package com.nanda.dairyagro;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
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

    private static final String LIVE_URL = "https://999nanda.github.io/Dairy-apk/";
    private static final String FALLBACK_ASSET_URL = "file:///android_asset/index.html";
    private static final int FILE_CHOOSER_REQUEST_CODE = 1001;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private boolean fallbackLoaded = false;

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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        }

        webView.addJavascriptInterface(new DownloadBridge(), "AndroidDownloader");

        webView.setWebViewClient(new WebViewClient() {
            private boolean handleExternalUrl(String url) {
                if (url == null) return false;
                String lower = url.toLowerCase(Locale.ROOT);
                if (lower.startsWith("https://999nanda.github.io/") || lower.startsWith("file://")) {
                    return false;
                }
                if (lower.startsWith("https://wa.me/") || lower.startsWith("http://wa.me/")
                        || lower.startsWith("https://api.whatsapp.com/")
                        || lower.startsWith("whatsapp:") || lower.startsWith("tel:")
                        || lower.startsWith("mailto:") || lower.startsWith("sms:")) {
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
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleExternalUrl(url);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && request.isForMainFrame()) {
                    loadOfflineFallback(view, request.getUrl().toString());
                }
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                super.onReceivedError(view, errorCode, description, failingUrl);
                loadOfflineFallback(view, failingUrl);
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView webView,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams fileChooserParams) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST_CODE);
                } catch (Exception e) {
                    filePathCallback = null;
                    showToast("❌ ফাইল সিলেক্ট করা যাচ্ছে না");
                    return false;
                }
                return true;
            }
        });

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

        // অনলাইনে থাকলে সরাসরি GitHub Pages-এর সর্বশেষ ভার্সন লোড করবে; অফলাইনে থাকলে ক্যাশ/অ্যাসেট থেকে চলবে
        if (isNetworkAvailable()) {
            s.setCacheMode(WebSettings.LOAD_NO_CACHE);
            webView.loadUrl(LIVE_URL);
        } else {
            s.setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
            webView.loadUrl(LIVE_URL);
        }
    }

    private void loadOfflineFallback(WebView view, String failingUrl) {
        if (!fallbackLoaded && failingUrl != null && failingUrl.startsWith("https://999nanda.github.io/")) {
            fallbackLoaded = true;
            view.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
            view.loadUrl(FALLBACK_ASSET_URL);
            showToast("ইন্টারনেট নেই — অফলাইন মোড চালু হয়েছে");
        }
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Network network = cm.getActiveNetwork();
            if (network == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(network);
            return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } else {
            @SuppressWarnings("deprecation")
            NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (filePathCallback == null) return;
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK && data != null) {
                String dataString = data.getDataString();
                if (dataString != null) {
                    results = new Uri[]{Uri.parse(dataString)};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    private String cleanMime(String mime) {
        if (mime == null) return "";
        String cleaned = mime.split(";")[0].trim().toLowerCase(Locale.ROOT);
        return cleaned;
    }

    private String ensureFileExtension(String fileName, String mimeType) {
        String name = (fileName == null || fileName.trim().isEmpty()) ? "Nanda_Dairy_File" : fileName.trim();
        int dot = name.lastIndexOf('.');
        if (dot > 0 && dot < name.length() - 1) return name;
        String m = cleanMime(mimeType);
        if ("text/csv".equals(m) || "text/comma-separated-values".equals(m)) return name + ".csv";
        if ("application/vnd.ms-excel".equals(m)) return name + ".xls";
        if ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet".equals(m)) return name + ".xlsx";
        if ("application/msword".equals(m)) return name + ".doc";
        if ("application/vnd.openxmlformats-officedocument.wordprocessingml.document".equals(m)) return name + ".docx";
        if ("application/pdf".equals(m)) return name + ".pdf";
        if ("text/plain".equals(m)) return name + ".txt";
        if ("application/json".equals(m)) return name + ".json";
        if ("text/html".equals(m)) return name + ".html";
        if ("image/png".equals(m)) return name + ".png";
        if ("image/jpeg".equals(m)) return name + ".jpg";
        return name;
    }

    private String resolveMimeFromName(String fileName, String fallbackMime) {
        String lower = (fileName != null) ? fileName.toLowerCase(Locale.ROOT).trim() : "";
        String ext = "";
        int dot = lower.lastIndexOf('.');
        if (dot != -1 && dot < lower.length() - 1) {
            ext = lower.substring(dot + 1);
        }
        // Standard Android-recognized MIME types so Files/Downloads shows proper icons and opens directly
        if ("csv".equals(ext)) return "text/comma-separated-values";
        if ("xls".equals(ext)) return "application/vnd.ms-excel";
        if ("xlsx".equals(ext)) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        if ("doc".equals(ext)) return "application/msword";
        if ("docx".equals(ext)) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if ("pdf".equals(ext)) return "application/pdf";
        if ("txt".equals(ext)) return "text/plain";
        if ("json".equals(ext)) return "application/json";
        if ("html".equals(ext) || "htm".equals(ext)) return "text/html";
        if ("png".equals(ext)) return "image/png";
        if ("jpg".equals(ext) || "jpeg".equals(ext)) return "image/jpeg";
        if ("zip".equals(ext)) return "application/zip";
        if (!ext.isEmpty()) {
            String osMime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            if (osMime != null && !osMime.trim().isEmpty()) return osMime;
        }
        String fb = cleanMime(fallbackMime);
        return (!fb.isEmpty()) ? fb : "application/octet-stream";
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
            String baseName = (fileName == null || fileName.trim().isEmpty())
                    ? "Nanda_Dairy_File"
                    : fileName.replaceAll("[\\\\/:*?\"<>|]+", "_").trim();
            String safeName = ensureFileExtension(baseName, mimeType);
            String safeMime = resolveMimeFromName(safeName, mimeType);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                values.put(MediaStore.Downloads.IS_PENDING, 1);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    try {
                        OutputStream out = getContentResolver().openOutputStream(uri);
                        if (out != null) {
                            out.write(bytes);
                            out.flush();
                            out.close();
                        }
                        ContentValues done = new ContentValues();
                        done.put(MediaStore.Downloads.IS_PENDING, 0);
                        getContentResolver().update(uri, done, null, null);
                    } catch (Exception writeErr) {
                        getContentResolver().delete(uri, null, null);
                        throw writeErr;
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
                MediaScannerConnection.scanFile(
                        MainActivity.this,
                        new String[]{file.getAbsolutePath()},
                        new String[]{safeMime},
                        null
                );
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
                String pure = base64Data;
                if (pure != null) {
                    int idx = pure.indexOf(',');
                    if (idx != -1) pure = pure.substring(idx + 1);
                }
                byte[] bytes = Base64.decode(pure, Base64.DEFAULT);
                saveBytesToDownloads(bytes, fileName, mimeType);
            } catch (Exception e) {
                showToast("❌ ডাউনলোড ব্যর্থ: " + e.getMessage());
            }
        }

        @JavascriptInterface
        public void printPage(final String jobName) {
            new Handler(Looper.getMainLooper()).post(new Runnable() {
                @Override
                public void run() {
                    try {
                        PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        if (printManager == null) {
                            showToast("❌ এই ফোনে প্রিন্ট সার্ভিস পাওয়া যায়নি");
                            return;
                        }
                        String title = (jobName != null && !jobName.trim().isEmpty())
                                ? jobName.trim()
                                : "Nanda Dairy And Agro";
                        PrintDocumentAdapter adapter;
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                            adapter = webView.createPrintDocumentAdapter(title);
                        } else {
                            @SuppressWarnings("deprecation")
                            PrintDocumentAdapter legacy = webView.createPrintDocumentAdapter();
                            adapter = legacy;
                        }
                        printManager.print(title, adapter, new PrintAttributes.Builder().build());
                    } catch (Exception e) {
                        showToast("❌ প্রিন্ট ব্যর্থ: " + e.getMessage());
                    }
                }
            });
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
