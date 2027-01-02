package com.madoverlord.game;

import androidx.annotation.NonNull;
import com.android.billingclient.api.AccountIdentifiers;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.android.billingclient.api.UnfetchedProduct;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * 구글 플레이 결제 (D-202) — js/engine_v2/playBilling_v2.js 와 짝. 플레이판에만 있다(src/play, 개발판 · 웹에는 없음).
 * 구글과 이야기하는 일만 한다: 상품 가격 받기 · 결제 창 띄우기 · 처리 안 끝난 구매 읽기.
 * 지급과 구매 확정(acknowledge · consume)은 하지 않는다 — 게임 서버가 구매 토큰을 구글에 확인하고 지급한 뒤 확정한다
 * (MD/설계_API.md 2-5). 구글은 3일 안에 확정되지 않은 구매를 저절로 환불한다.
 *   products({ ids })      → { items: [{ id, price, micros, currency }], missing: [{ id, code }] }   code = UnfetchedProduct.StatusCode
 *   buy({ id, account })   → { purchases: [구매] }  account = 계정을 알아볼 수 없게 바꾼 값(64자까지, 이메일 등 개인정보 금지)
 *   purchases()            → { purchases: [구매] }  아직 소비되지 않은 것 (대기 중 포함)
 *   구매 = { id, token, orderId, state: purchased | pending | unknown, acknowledged, account }
 *   알림 'purchases'       → { purchases } 기다리던 결제가 나중에 끝났을 때 (buy로 기다리는 중이 아니면)
 * 오류 코드: CANCELED(사용자가 닫음) · OWNED(이미 가진 상품) · NO_ITEM(살 수 없는 상품) · UNAVAILABLE(플레이 결제를 쓸 수 없는 기기 · 계정)
 *           · NETWORK(연결 문제) · FAILED(그 밖). data.detail에 구글이 준 내용.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    private static final class Waiter {
        final PluginCall call;
        final Runnable next;

        Waiter(PluginCall call, Runnable next) {
            this.call = call;
            this.next = next;
        }
    }

    private BillingClient client;
    private final List<Waiter> waiting = new ArrayList<>();   // 연결을 기다리는 요청. 아래 네 값은 waiting을 잠그고 씀
    private boolean connecting;
    private boolean connected;
    private PluginCall buying;   // 결제 창이 떠 있는 동안의 buy 요청

    @Override
    public void load() {
        // 연결은 처음 쓸 때 (상점을 열지 않으면 구글과 통신하지 않음)
        client = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        client.endConnection();
    }

    @PluginMethod
    public void products(PluginCall call) {
        List<String> ids = idsOf(call);
        if (ids.isEmpty()) {
            call.reject("ids가 없습니다", "FAILED");
            return;
        }
        whenReady(call, () -> client.queryProductDetailsAsync(query(ids), (result, found) -> {
            if (result.getResponseCode() != BillingResponseCode.OK) {
                fail(call, result);
                return;
            }
            JSArray items = new JSArray();
            JSArray missing = new JSArray();
            for (ProductDetails details : found.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails offer = offerOf(details);
                if (offer == null) {
                    missing.put(missingItem(details.getProductId(), UnfetchedProduct.StatusCode.NO_ELIGIBLE_OFFER));
                    continue;
                }
                JSObject item = new JSObject();
                item.put("id", details.getProductId());
                item.put("price", offer.getFormattedPrice());
                item.put("micros", offer.getPriceAmountMicros());
                item.put("currency", offer.getPriceCurrencyCode());
                items.put(item);
            }
            for (UnfetchedProduct product : found.getUnfetchedProductList()) {
                missing.put(missingItem(product.getProductId(), product.getStatusCode()));
            }
            JSObject out = new JSObject();
            out.put("items", items);
            out.put("missing", missing);
            call.resolve(out);
        }));
    }

    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("id", "");
        String account = call.getString("account", "");
        if (id.isEmpty() || account.isEmpty() || account.length() > 64) {
            call.reject("id 또는 account가 올바르지 않습니다", "FAILED");
            return;
        }
        // 상품 정보는 살 때마다 새로 받음 — 오래된 것으로 결제 창을 띄우면 실패할 수 있음
        whenReady(call, () -> client.queryProductDetailsAsync(query(Collections.singletonList(id)), (result, found) -> {
            if (result.getResponseCode() != BillingResponseCode.OK) {
                fail(call, result);
                return;
            }
            ProductDetails details = found.getProductDetailsList().isEmpty() ? null : found.getProductDetailsList().get(0);
            ProductDetails.OneTimePurchaseOfferDetails offer = details == null ? null : offerOf(details);
            if (offer == null) {
                reject(call, "NO_ITEM", "구글 플레이에 팔 수 있는 상품이 없음: " + id);
                return;
            }
            BillingFlowParams.ProductDetailsParams.Builder product = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details);
            String offerToken = offer.getOfferToken();
            if (offerToken != null && !offerToken.isEmpty()) product.setOfferToken(offerToken);   // 빈 값을 넣으면 오류
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(product.build()))
                .setObfuscatedAccountId(account)
                .build();
            getActivity().runOnUiThread(() -> launch(call, params));
        }));
    }

    @PluginMethod
    public void purchases(PluginCall call) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build();
        whenReady(call, () -> client.queryPurchasesAsync(params, (result, list) -> {
            if (result.getResponseCode() == BillingResponseCode.OK) call.resolve(purchasesOf(list));
            else fail(call, result);
        }));
    }

    /** 결제 창의 결과. 창을 띄운 요청이 없으면(기다리던 결제가 나중에 끝남) 게임에 알림으로 보냄 */
    @Override
    public void onPurchasesUpdated(@NonNull BillingResult result, List<Purchase> list) {
        PluginCall call = takeBuying(null);
        if (result.getResponseCode() == BillingResponseCode.OK && list != null) {
            if (call != null) call.resolve(purchasesOf(list));
            else notifyListeners("purchases", purchasesOf(list));
        } else if (call != null) {
            fail(call, result);
        }
    }

    private void launch(PluginCall call, BillingFlowParams params) {
        PluginCall before = takeBuying(call);
        if (before != null) reject(before, "CANCELED", "다른 결제를 시작함");   // 결과를 못 받은 채 남은 앞 요청
        BillingResult result = client.launchBillingFlow(getActivity(), params);
        if (result.getResponseCode() == BillingResponseCode.OK) return;   // 결과는 onPurchasesUpdated로
        PluginCall mine = takeBuying(null);
        if (mine != null) fail(mine, result);
    }

    private PluginCall takeBuying(PluginCall next) {
        synchronized (waiting) {
            PluginCall before = buying;
            buying = next;
            return before;
        }
    }

    /** 구글 플레이에 연결된 뒤 실행. 한 번 연결되면 끊겨도 라이브러리가 다시 이음 */
    private void whenReady(PluginCall call, Runnable next) {
        boolean now;
        synchronized (waiting) {
            now = connected;
            if (!now) {
                waiting.add(new Waiter(call, next));
                if (connecting) return;
                connecting = true;
            }
        }
        if (now) {
            next.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                boolean ok = result.getResponseCode() == BillingResponseCode.OK;
                List<Waiter> list;
                synchronized (waiting) {
                    connecting = false;
                    connected = ok;
                    list = new ArrayList<>(waiting);
                    waiting.clear();
                }
                for (Waiter waiter : list) {
                    if (ok) waiter.next.run();
                    else fail(waiter.call, result);
                }
            }

            @Override
            public void onBillingServiceDisconnected() {}   // enableAutoServiceReconnection이 다시 이음
        });
    }

    private static List<String> idsOf(PluginCall call) {
        List<String> ids = new ArrayList<>();
        JSArray array = call.getArray("ids", new JSArray());
        for (int i = 0; i < array.length(); i++) {
            String id = array.optString(i, "");
            if (!id.isEmpty()) ids.add(id);
        }
        return ids;
    }

    private static QueryProductDetailsParams query(List<String> ids) {
        List<QueryProductDetailsParams.Product> list = new ArrayList<>();
        for (String id : ids) {
            list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        }
        return QueryProductDetailsParams.newBuilder().setProductList(list).build();
    }

    private static ProductDetails.OneTimePurchaseOfferDetails offerOf(ProductDetails details) {
        ProductDetails.OneTimePurchaseOfferDetails one = details.getOneTimePurchaseOfferDetails();
        if (one != null) return one;
        List<ProductDetails.OneTimePurchaseOfferDetails> list = details.getOneTimePurchaseOfferDetailsList();
        return list == null || list.isEmpty() ? null : list.get(0);
    }

    private static JSObject missingItem(String id, int code) {
        JSObject item = new JSObject();
        item.put("id", id);
        item.put("code", code);
        return item;
    }

    private static JSObject purchasesOf(List<Purchase> list) {
        JSArray out = new JSArray();
        for (Purchase purchase : list) {
            AccountIdentifiers who = purchase.getAccountIdentifiers();
            int state = purchase.getPurchaseState();
            JSObject item = new JSObject();
            item.put("id", purchase.getProductsList().isEmpty() ? "" : purchase.getProductsList().get(0).getProductId());
            item.put("token", purchase.getPurchaseToken());
            item.put("orderId", purchase.getOrderId());
            item.put("state", state == Purchase.PurchaseState.PURCHASED ? "purchased" : state == Purchase.PurchaseState.PENDING ? "pending" : "unknown");
            item.put("acknowledged", purchase.isAcknowledged());
            item.put("account", who == null ? null : who.getObfuscatedAccountId());
            out.put(item);
        }
        JSObject box = new JSObject();
        box.put("purchases", out);
        return box;
    }

    private static void fail(PluginCall call, BillingResult result) {
        String code;
        switch (result.getResponseCode()) {
            case BillingResponseCode.USER_CANCELED: code = "CANCELED"; break;
            case BillingResponseCode.ITEM_ALREADY_OWNED: code = "OWNED"; break;
            case BillingResponseCode.ITEM_UNAVAILABLE: code = "NO_ITEM"; break;
            case BillingResponseCode.BILLING_UNAVAILABLE: code = "UNAVAILABLE"; break;
            case BillingResponseCode.NETWORK_ERROR:
            case BillingResponseCode.SERVICE_UNAVAILABLE:
            case BillingResponseCode.SERVICE_DISCONNECTED: code = "NETWORK"; break;
            default: code = "FAILED";
        }
        reject(call, code, result.getResponseCode() + "/" + result.getOnPurchasesUpdatedSubResponseCode() + " " + result.getDebugMessage());
    }

    private static void reject(PluginCall call, String code, String detail) {
        JSObject data = new JSObject();
        data.put("detail", detail);
        call.reject(detail, code, null, data);
    }
}
