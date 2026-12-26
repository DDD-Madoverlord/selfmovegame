package com.madoverlord.game;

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

/**
 * 구글 로그인 (D-189) — js/engine_v2/googleSignIn_v2.js 와 짝.
 * 기기의 구글 계정(Credential Manager)으로 로그인 창을 띄우고 ID 토큰을 돌려준다. 토큰은 게임이 서버로 보내고 서버가 확인한다.
 *   signIn({ clientId })  clientId = 구글 클라우드 콘솔의 '웹 애플리케이션' 클라이언트 ID (토큰의 대상) → { idToken }
 *                         오류 코드: CANCELED(사용자가 닫음) · NO_CREDENTIAL(기기에 구글 계정 없음) · FAILED(그 밖)
 *   clear()               로그아웃 뒤 — 다음 로그인에서 계정을 다시 고르게
 * 구글이 이 앱을 알아보려면 콘솔에 Android 클라이언트(패키지 이름 + 서명 키 SHA-1)가 있어야 한다:
 * 직접 설치한 APK는 올릴 때 쓰는 키, 플레이 스토어로 받은 앱은 '앱 서명 키'의 SHA-1.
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
                    if (e instanceof GetCredentialCancellationException) call.reject("취소", "CANCELED");
                    else if (e instanceof NoCredentialException) call.reject("기기에 구글 계정이 없습니다", "NO_CREDENTIAL");
                    else call.reject(e.getType() + ": " + e.getMessage(), "FAILED", e);
                }
            });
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
