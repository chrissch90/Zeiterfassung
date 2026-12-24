package de.atwork.test;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    final String js = lesen("atwork-hook.js");
    getBridge().setWebViewClient(new BridgeWebViewClient(getBridge()) {
      @Override
      public void onPageFinished(WebView view, String url) {
        super.onPageFinished(view, url);
        if (js.length() > 0) view.evaluateJavascript(js, null);
      }
    });
  }

  private String lesen(String name) {
    try {
      InputStream in = getAssets().open(name);
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] buf = new byte[4096];
      int n;
      while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
      in.close();
      return out.toString("UTF-8");
    } catch (Exception e) {
      return "";
    }
  }
}
