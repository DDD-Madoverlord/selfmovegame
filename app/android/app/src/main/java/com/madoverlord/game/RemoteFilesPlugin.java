package com.madoverlord.game;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 앱 밖에 둔 게임 파일 받기 (D-162, 2026-12-13 — 앱 용량 100MB 아래) — js/engine_v2/remoteAssets_v2.js 에서
 * window.Capacitor.Plugins.RemoteFiles 로 부름. 개발판 · 플레이판 모두.
 * get({ url, path, sha256, size }): 앱 저장 공간 files/remote/<SHA-256 앞 16자>/<path> 에 받아 두고 { path: 절대 경로 } —
 * 이미 있으면 받지 않음(내용이 바뀌면 SHA-256이 달라 새 폴더). 받은 뒤 크기 · SHA-256을 확인하고 다르면 지우고 reject.
 * 다 받은 뒤 같은 경로의 예전 내용(다른 SHA 폴더)은 지움. WebView는 Capacitor.convertFileSrc 주소로 읽음(앱과 같은 출처).
 * 주소는 HTTPS만(시험용 http://localhost · 127.0.0.1 허용), 경로는 assets/ 아래 영문 · 숫자 · . _ - / 만, 파일 하나 32MB까지.
 */
@CapacitorPlugin(name = "RemoteFiles")
public class RemoteFilesPlugin extends Plugin {
    private static final long MAX_BYTES = 32L * 1024 * 1024;
    private static final int TIMEOUT_MS = 15000;
    private final ExecutorService pool = Executors.newFixedThreadPool(3);

    private static boolean allowedUrl(String url) {
        if (url == null) return false;
        try {
            URI uri = new URI(url);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if ("https".equalsIgnoreCase(scheme)) return host != null && !host.isEmpty();
            return "http".equalsIgnoreCase(scheme) && ("localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host));
        } catch (Exception e) {
            return false;
        }
    }

    @PluginMethod
    public void get(PluginCall call) {
        String url = call.getString("url");
        String path = call.getString("path", "");
        String sha = call.getString("sha256", "").toLowerCase();
        long size = call.getData().optLong("size", -1);
        if (!allowedUrl(url)) {
            call.reject("앱 밖 파일 주소는 HTTPS 또는 시험용 http://localhost만 허용됩니다");
            return;
        }
        if (!path.matches("assets/[A-Za-z0-9._/-]+") || path.contains("..") || !sha.matches("[0-9a-f]{64}")) {
            call.reject("앱 밖 파일 경로 · 체크섬이 올바르지 않습니다");
            return;
        }
        File root = new File(getContext().getFilesDir(), "remote");
        File file = new File(new File(root, sha.substring(0, 16)), path);
        try {
            if (!file.getCanonicalPath().startsWith(root.getCanonicalPath() + File.separator)) throw new Exception("경로");
        } catch (Exception e) {
            call.reject("앱 밖 파일 경로가 올바르지 않습니다");
            return;
        }
        if (file.isFile() && (size < 0 || file.length() == size)) {
            resolve(call, file);
            return;
        }
        pool.execute(() -> {
            File part = new File(file.getPath() + "." + Long.toHexString(System.nanoTime()) + ".part");
            HttpURLConnection con = null;
            try {
                File dir = file.getParentFile();
                if (dir != null && !dir.isDirectory() && !dir.mkdirs()) throw new Exception("폴더를 만들지 못함");
                con = (HttpURLConnection) URI.create(url).toURL().openConnection();
                con.setConnectTimeout(TIMEOUT_MS);
                con.setReadTimeout(TIMEOUT_MS);
                int status = con.getResponseCode();
                if (status != 200) throw new Exception("HTTP " + status);
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                long total = 0;
                try (InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                    byte[] b = new byte[64 * 1024];
                    for (int n; (n = in.read(b)) != -1; ) {
                        total += n;
                        if (total > MAX_BYTES) throw new Exception("너무 큼");
                        digest.update(b, 0, n);
                        out.write(b, 0, n);
                    }
                }
                if (size >= 0 && total != size) throw new Exception("크기가 다름 (" + total + " ≠ " + size + ")");
                if (!hex(digest.digest()).equals(sha)) throw new Exception("체크섬이 다름");
                if (file.exists() && !file.delete()) throw new Exception("예전 파일을 지우지 못함");
                if (!part.renameTo(file)) throw new Exception("이름을 바꾸지 못함");
                removeOld(root, sha.substring(0, 16), path);
                resolve(call, file);
            } catch (Exception e) {
                if (part.exists()) part.delete();
                call.reject("받지 못함: " + path + " (" + e.getMessage() + ")");
            } finally {
                if (con != null) con.disconnect();
            }
        });
    }

    /** 같은 경로의 예전 내용(다른 SHA 폴더)을 지움 */
    private static void removeOld(File root, String keep, String path) {
        File[] dirs = root.listFiles();
        if (dirs == null) return;
        for (File d : dirs) {
            if (!d.isDirectory() || d.getName().equals(keep)) continue;
            File old = new File(d, path);
            if (old.isFile()) old.delete();
        }
    }

    private static void resolve(PluginCall call, File file) {
        JSObject r = new JSObject();
        r.put("path", file.getAbsolutePath());
        call.resolve(r);
    }

    private static String hex(byte[] bytes) {
        char[] digits = "0123456789abcdef".toCharArray();
        StringBuilder result = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) result.append(digits[(b & 0xff) >>> 4]).append(digits[b & 0xf]);
        return result.toString();
    }
}
