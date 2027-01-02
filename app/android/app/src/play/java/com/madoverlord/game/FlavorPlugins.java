package com.madoverlord.game;

import com.getcapacitor.BridgeActivity;

final class FlavorPlugins {
    static void register(BridgeActivity activity) {
        // 플레이판은 구글 플레이에서 업데이트함 (AppUpdatePlugin 없음).
        activity.registerPlugin(PlayBillingPlugin.class);   // 구글 플레이 결제 (D-202) — 플레이판만
    }
}
