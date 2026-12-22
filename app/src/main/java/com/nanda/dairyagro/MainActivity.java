package com.nanda.dairyagro;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.util.Locale;

public class MainActivity extends Activity {
    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setLoadsImagesAutomatically(true);
        s.setDefaultTextEncodingName("UTF-8");

        webView.addJavascriptInterface(new DownloadBridge(), "AndroidDownloader");

        webView.setWebViewClient(new WebViewClient() {
            private boolean handleExternalUrl(String url) {
                if (url == null) return false;
                if (url.startsWith("https://wa.me/") || url.startsWith("http://wa.me/")
                        || url.startsWith("whatsapp:") || url.startsWith("tel:") || url.startsWith("mailto:")) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(intent);
                        return true;
                    } catch (Exception ignored) {
                    }
                }
                return false;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleExternalUrl(request.getUrl().toString());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleExternalUrl(url);
            }
        });

        webView.setWebChromeClient(new WebChromeClient());

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                String fallbackName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                if (fallbackName == null || fallbackName.trim().isEmpty() || fallbackName.equals("downloadfile.bin")) {
                    fallbackName = "Nanda_Dairy_File";
                }
                String safeMime = (mimetype != null && !mimetype.trim().isEmpty()) ? mimetype : "application/octet-stream";

                if (url != null && url.startsWith("blob:")) {
                    String js = "(function(){"
                            + "var targetUrl = " + JSONObject.quote(url) + ";"
                            + "var realName = '';"
                            + "var links = document.querySelectorAll('a[download]');"
                            + "for (var i = links.length - 1; i >= 0; i--) {"
                            + "  if (links[i].href === targetUrl || links[i].getAttribute('href') === targetUrl) {"
                            + "    realName = links[i].getAttribute('download') || '';"
                            + "    break;"
                            + "  }"
                            + "}"
                            + "if (!realName) {"
                            + "  var barLink = document.querySelector('#nandaMobileDownloadBar a[download]');"
                            + "  if (barLink) realName = barLink.getAttribute('download') || '';"
                            + "}"
                            + "if (!realName) realName = " + JSONObject.quote(fallbackName) + ";"
                            + "fetch(targetUrl)"
                            + ".then(function(r){ return r.blob(); })"
                            + ".then(function(b){"
                            + "  var fr = new FileReader();"
                            + "  fr.onloadend = function(){"
                            + "    var res = String(fr.result || '');"
                            + "    var idx = res.indexOf(',');"
                            + "    if(idx !== -1 && window.AndroidDownloader){"
                            + "      window.AndroidDownloader.saveBase64File(res.slice(idx+1), realName, " + JSONObject.quote(safeMime) + ");"
                            + "    }"
                            + "  };"
                            + "  fr.readAsDataURL(b);"
                            + "});"
                            + "})();";
                    webView.evaluateJavascript(js, null);
                } else if (url != null && url.startsWith("data:")) {
                    saveDataUri(url, fallbackName, safeMime);
                }
            }
        });

        webView.loadUrl("file:///android_asset/index.html");
    }

    private String resolveMimeFromName(String fileName, String fallbackMime) {
        String lower = (fileName != null) ? fileName.toLowerCase(Locale.ROOT) : "";
        if (lower.endsWith(".csv")) return "text/csv";
        if (lower.endsWith(".doc")) return "application/msword";
        if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".txt")) return "text/plain";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
        return (fallbackMime != null && !fallbackMime.trim().isEmpty()) ? fallbackMime : "application/octet-stream";
    }

    private void saveDataUri(String dataUri, String fileName, String fallbackMime) {
        try {
            int commaIdx = dataUri.indexOf(',');
            if (commaIdx == -1) return;
            String meta = dataUri.substring(5, commaIdx);
            String raw = dataUri.substring(commaIdx + 1);
            String mime = meta.split(";")[0];
            if (mime == null || mime.trim().isEmpty()) mime = fallbackMime;
            byte[] bytes;
            if (meta.toLowerCase(Locale.ROOT).contains(";base64")) {
                bytes = Base64.decode(raw, Base64.DEFAULT);
            } else {
                String decoded = URLDecoder.decode(raw, "UTF-8");
                bytes = decoded.getBytes("UTF-8");
            }
            saveBytesToDownloads(bytes, fileName, mime);
        } catch (Exception e) {
            showToast("❌ ডাউনলোড ব্যর্থ: " + e.getMessage());
        }
    }

    private void saveBytesToDownloads(byte[] bytes, String fileName, String mimeType) {
        try {
            String safeName = (fileName == null || fileName.trim().isEmpty())
                    ? "Nanda_Dairy_File"
                    : fileName.replaceAll("[\\\\/:*?\"<>|]+", "_").trim();
            String safeMime = resolveMimeFromName(safeName, mimeType);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    OutputStream out = getContentResolver().openOutputStream(uri);
                    if (out != null) {
                        out.write(bytes);
                        out.flush();
                        out.close();
                    }
                }
            } else {
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!dir.exists()) dir.mkdirs();
                File file = new File(dir, safeName);
                FileOutputStream fos = new FileOutputStream(file);
                fos.write(bytes);
                fos.flush();
                fos.close();
            }
            showToast("✅ Downloads ফোল্ডারে সেভ হয়েছে: " + safeName);
        } catch (Exception e) {
            showToast("❌ ডাউনলোড ব্যর্থ: " + e.getMessage());
        }
    }

    private void showToast(final String message) {
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show();
            }
        });
    }

    private class DownloadBridge {
        @JavascriptInterface
        public void saveBase64File(String base64Data, String fileName, String mimeType) {
            try {
                byte[] bytes = Base64.decode(base64Data, Base64.DEFAULT);
                saveBytesToDownloads(bytes, fileName, mimeType);
            } catch (Exception e) {
                showToast("❌ ডাউনলোড ব্যর্থ: " + e.getMessage());
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
