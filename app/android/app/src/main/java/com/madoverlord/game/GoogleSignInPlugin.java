package com.madoverlord.game;

import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.os.Build;
import android.os.CancellationSignal;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * 구글 로그인 (D-189) — js/engine_v2/googleSignIn_v2.js 와 짝.
 * 기기의 구글 계정(Credential Manager)으로 로그인 창을 띄우고 ID 토큰을 돌려준다. 토큰은 게임이 서버로 보내고 서버가 확인한다.
 *   signIn({ clientId })  clientId = 구글 클라우드 콘솔의 '웹 애플리케이션' 클라이언트 ID (토큰의 대상) → { idToken }
 *                         오류 코드: CANCELED(사용자가 닫음) · NO_CREDENTIAL(기기에 구글 계정 없음) · CONFIG(구글이 앱을 못 알아봄) · FAILED(그 밖)
 *                         오류에는 data.detail(구글이 준 오류 내용) · data.cert(이 앱의 서명 인증서 SHA-1)가 붙음 — 원인을 찾는 용도
 *   clear()               로그아웃 뒤 — 다음 로그인에서 계정을 다시 고르게
 * 구글이 이 앱을 알아보려면 콘솔에 Android 클라이언트(패키지 이름 + 서명 키 SHA-1)가 있어야 한다:
 * 직접 설치한 APK는 올릴 때 쓰는 키, 플레이 스토어로 받은 앱은 '앱 서명 키'의 SHA-1.
 * 플레이 콘솔에서 앱 서명 키를 바꾼 적이 있으면 '이전 앱 서명 키'도 등록해야 함 — 기기에 따라 이전 키로 서명된 앱을 받음.
 * 등록이 빠지면 구글이 계정 창을 닫고 '취소'(GetCredentialCancellationException)로 돌려주는 일이 있음 (12-26 스토어 앱에서 겪음)
 * → "[16] Account reauth failed" 같은 내용이면 CONFIG로 구분. 그 밖의 취소는 게임 쪽이 걸린 시간으로 한 번 더 가름.
 */
@CapacitorPlugin(name = "GoogleSignIn")
public class GoogleSignInPlugin extends Plugin {

    @PluginMethod
    public void signIn(PluginCall call) {
        String clientId = call.getString("clientId");
        if (clientId == null || clientId.isEmpty()) {
            call.reject("clientId가 없습니다", "FAILED");
            return;
        }
        GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(clientId).build();
        GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
        CredentialManager manager = CredentialManager.create(getContext());
        manager.getCredentialAsync(getActivity(), request, new CancellationSignal(), ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse result) {
                    Credential credential = result.getCredential();
                    if (!(credential instanceof CustomCredential)
                        || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                        call.reject("구글 ID 토큰이 아닌 응답: " + credential.getType(), "FAILED");
                        return;
                    }
                    try {
                        String idToken = GoogleIdTokenCredential.createFrom(credential.getData()).getIdToken();
                        JSObject out = new JSObject();
                        out.put("idToken", idToken);
                        call.resolve(out);
                    } catch (Exception e) {
                        call.reject("구글 ID 토큰을 읽지 못했습니다", "FAILED", e);
                    }
                }

                @Override
                public void onError(@NonNull GetCredentialException e) {
                    String detail = e.getClass().getSimpleName() + ": " + e.getMessage();
                    JSObject data = new JSObject();
                    data.put("detail", detail);
                    data.put("cert", certSha1());
                    String code = "FAILED";
                    if (e instanceof GetCredentialCancellationException) {
                        String m = e.getMessage() == null ? "" : e.getMessage().toLowerCase(Locale.ROOT);
                        code = m.contains("[16]") || m.contains("reauth") ? "CONFIG" : "CANCELED";
                    } else if (e instanceof NoCredentialException) {
                        code = "NO_CREDENTIAL";
                    }
                    call.reject(detail, code, null, data);
                }
            });
    }

    /** 이 앱이 서명된 인증서의 SHA-1 (키를 바꾼 앱은 예전 것부터 지금 것까지 쉼표로) — 구글 콘솔에 등록할 값. 공개돼도 되는 값 */
    private String certSha1() {
        try {
            PackageManager pm = getContext().getPackageManager();
            String pkg = getContext().getPackageName();
            Signature[] signatures;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                SigningInfo info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES).signingInfo;
                signatures = info == null ? null : info.hasMultipleSigners() ? info.getApkContentsSigners() : info.getSigningCertificateHistory();
            } else {
                PackageInfo old = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES);
                signatures = old.signatures;
            }
            if (signatures == null) return "";
            StringBuilder out = new StringBuilder();
            for (Signature signature : signatures) {
                byte[] hash = MessageDigest.getInstance("SHA-1").digest(signature.toByteArray());
                if (out.length() > 0) out.append(',');
                for (int i = 0; i < hash.length; i++) out.append(i == 0 ? "" : ":").append(String.format(Locale.ROOT, "%02X", hash[i]));
            }
            return out.toString();
        } catch (Exception e) {
            return "";
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override
                public void onResult(Void result) { call.resolve(); }

                @Override
                public void onError(@NonNull ClearCredentialException e) { call.resolve(); }   // 못 지워도 로그아웃은 끝난 것
            });
    }
}
