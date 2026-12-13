package com.madoverlord.game;

import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Android 뒤로 단추 (12-15) — js/ui_v2/backButton_v2.js 와 짝.
 * 뒤로를 누르면 게임의 window.madOverlordBack() 을 부른다. true가 아니면(게임이 아직 안 떴거나 처리하지 않음)
 * 앱을 닫지 않고 홈 화면으로 물러난다. 게임의 '종료' 단추는 exit() 를 불러 앱을 끝낸다.
 */
@CapacitorPlugin(name = "AppBack")
public class AppBackPlugin extends Plugin {
    private static final String CALL =
        "(function(){try{return !!(window.madOverlordBack&&window.madOverlordBack()===true)}catch(e){return false}})()";

    @Override
    public void load() {
        getActivity().getOnBackPressedDispatcher().addCallback(getActivity(), new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null || getBridge().getWebView() == null) {
                    getActivity().moveTaskToBack(true);
                    return;
                }
                getBridge().getWebView().evaluateJavascript(CALL, value -> {
                    if (!"true".equals(value)) getActivity().moveTaskToBack(true);
                });
            }
        });
    }

    @PluginMethod
    public void exit(PluginCall call) {
        call.resolve();
        getActivity().runOnUiThread(() -> getActivity().finishAndRemoveTask());
    }
}
