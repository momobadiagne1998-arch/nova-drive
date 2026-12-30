package com.novadrive.jeu;
import android.app.Activity;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;

public class Jeu extends Activity {
  private static final String HOTE = "jeu.novadrive.invalid";
  private static final String BASE = "https://" + HOTE + "/";
  private static final String SOURCE = "https://raw.githubusercontent.com/momobadiagne1998-arch/nova-drive/main/";
  private WebView web;
  private SharedPreferences pref;
  private File dossier;          // version téléchargée utilisée, ou null pour celle de l'application
  private String importer;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    pref = getSharedPreferences("maj", 0);
    final int incluse = versionIncluse();
    int recue = pref.getInt("version", 0);
    File d = new File(getFilesDir(), "maj/" + recue);
    if (recue > incluse && new File(d, "index.html").isFile()) dossier = d;
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.setBackgroundColor(0);
    setContentView(web);
    if (pref.getBoolean("migre", false)) { web.setWebViewClient(new Jeux()); web.loadUrl(BASE + "index.html"); }
    else {
      // première ouverture : reprend la progression de l'ancienne application
      web.setWebViewClient(new WebViewClient() {
        @Override public void onPageFinished(WebView v, String url) {
          if (importer != null) return;
          importer = "";
          v.evaluateJavascript("JSON.stringify(localStorage)", new ValueCallback<String>() {
            public void onReceiveValue(String brut) {
              if (brut == null || !brut.startsWith("\"")) brut = "\"{}\"";
              importer = "<!doctype html><meta charset=utf-8><script>try{var d=JSON.parse(" + brut.replace("</", "<\\/")
                + ");for(var k in d)if(localStorage.getItem(k)===null)localStorage.setItem(k,d[k])}catch(e){}location.replace('index.html')</script>";
              web.setWebViewClient(new Jeux());
              web.loadUrl(BASE + "importer.html");
            }
          });
        }
      });
      web.loadDataWithBaseURL("file:///android_asset/", "<html></html>", "text/html", "utf-8", null);
    }
    new Thread() { @Override public void run() { chercherMiseAJour(Math.max(incluse, pref.getInt("version", 0))); } }.start();
  }

  // sert les fichiers du jeu : la mise à jour téléchargée, sinon la copie de l'application
  private class Jeux extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      if (!HOTE.equals(r.getUrl().getHost())) return null;
      String nom = r.getUrl().getLastPathSegment();
      try {
        String type = nom != null && nom.endsWith(".js") ? "application/javascript" : "text/html";
        InputStream in;
        if ("importer.html".equals(nom) && importer != null) in = new ByteArrayInputStream(importer.getBytes("UTF-8"));
        else if (!valide(nom)) in = new ByteArrayInputStream(new byte[0]);
        else if (dossier != null && new File(dossier, nom).isFile()) in = new FileInputStream(new File(dossier, nom));
        else in = getAssets().open(nom);
        return new WebResourceResponse(type, "utf-8", in);
      } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0])); }
    }
    @Override public void onPageFinished(WebView v, String url) {
      if (url.endsWith("index.html")) pref.edit().putBoolean("migre", true).apply();
    }
  }

  private static boolean valide(String n) { return n != null && n.matches("[a-z0-9_-]+(\\.min)?\\.(js|html)"); }

  private int versionIncluse() {
    try { return Integer.parseInt(new BufferedReader(new InputStreamReader(getAssets().open("version.txt"))).readLine().trim()); }
    catch (Exception e) { return 0; }
  }

  private static byte[] telecharger(String adresse) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(adresse).openConnection();
    c.setConnectTimeout(10000); c.setReadTimeout(20000); c.setUseCaches(false);
    try {
      if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
      InputStream in = c.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] t = new byte[16384]; int n;
      while ((n = in.read(t)) > 0) { out.write(t, 0, n); if (out.size() > 8000000) throw new IOException("trop gros"); }
      in.close(); return out.toByteArray();
    } finally { c.disconnect(); }
  }

  // télécharge tous les fichiers avant d'activer la version : elle sert à la prochaine ouverture
  private void chercherMiseAJour(int actuelle) {
    try {
      String[] l = new String(telecharger(SOURCE + "version.txt"), "UTF-8").trim().split("\\s+");
      int nouvelle = Integer.parseInt(l[0]);
      if (nouvelle <= actuelle) return;
      File d = new File(getFilesDir(), "maj/" + nouvelle); d.mkdirs();
      boolean page = false;
      for (int i = 1; i < l.length; i++) {
        if (!valide(l[i])) return;
        FileOutputStream f = new FileOutputStream(new File(d, l[i]));
        f.write(telecharger(SOURCE + "jeu/" + l[i])); f.close();
        page |= l[i].equals("index.html");
      }
      if (page) pref.edit().putInt("version", nouvelle).apply();
    } catch (Exception e) { /* pas d'Internet : on réessaiera à la prochaine ouverture */ }
  }

  private void plein() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) plein(); }
  @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
  @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); }
  @Override public void onBackPressed() { moveTaskToBack(true); }
}
