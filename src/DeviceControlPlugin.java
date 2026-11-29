package com.rb.agent;

import android.Manifest;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;

import java.util.List;
import java.util.Locale;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * DeviceControl — the Android native layer that actually runs device commands.
 *
 * Ram's rule: "Call Papa" bolo to khud number dial nahi karna padega.
 * Flow: agent pehle Hindi mein poochta hai — "Papa ko call karun?"
 * Ram "Haan" bolega, tabhi ye plugin direct call lagata hai.
 *
 * CALL: ACTION_CALL — direct call, no dialer tap needed.
 *   Needs CALL_PHONE permission (granted by Ram when installing / first call)
 *   and READ_CONTACTS to find "Papa" in contacts by name.
 *   If the number is not found in contacts, it asks Ram for the number.
 * OPEN_APP: launch by package name, or by app name via the launcher.
 * SEARCH: opens a web search for the query.
 * UI_AUTOMATION: not implemented yet — returns an error, never a fake success.
 * The plugin never claims success without actually launching the intent.
 */
@CapacitorPlugin(
    name = "DeviceControl",
    permissions = {
        @Permission(alias = "call", strings = { Manifest.permission.CALL_PHONE }),
        @Permission(alias = "contacts", strings = { Manifest.permission.READ_CONTACTS })
    }
)
public class DeviceControlPlugin extends Plugin {

    private PluginCall savedCall;

    @PermissionCallback
    private void onCallPermission(PluginCall call) {
        if (hasCallPermission()) {
            placeCall(call);
        } else {
            call.reject("Call ki permission nahi mili. APK install karte waqt Call permission on karo.");
        }
    }

    @PermissionCallback
    private void onContactsPermission(PluginCall call) {
        if (hasContactsPermission()) {
            placeCall(call);
        } else {
            call.reject("Contacts ki permission nahi mili. Papa ka number dhoondhne ke liye Contacts permission on karo.");
        }
    }

    /** Launcher mein dikhne wale naam se app dhoondo, e.g. "WhatsApp" -> com.whatsapp. */
    private Intent findLaunchIntentByAppName(String appName) {
        if (appName == null || appName.isEmpty()) return null;
        String wanted = appName.trim().toLowerCase(Locale.ROOT);
        Intent launcher = new Intent(Intent.ACTION_MAIN);
        launcher.addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> apps = getContext().getPackageManager().queryIntentActivities(launcher, 0);
        ResolveInfo partial = null;
        for (ResolveInfo info : apps) {
            CharSequence label = info.loadLabel(getContext().getPackageManager());
            if (label == null) continue;
            String name = label.toString().trim().toLowerCase(Locale.ROOT);
            if (name.equals(wanted)) {
                return getContext().getPackageManager()
                        .getLaunchIntentForPackage(info.activityInfo.packageName);
            }
            if (partial == null && (name.contains(wanted) || wanted.contains(name))) {
                partial = info;
            }
        }
        if (partial != null) {
            return getContext().getPackageManager()
                    .getLaunchIntentForPackage(partial.activityInfo.packageName);
        }
        return null;
    }

    private boolean hasCallPermission() {
        return ContextCompat.checkSelfPermission(getContext(), Manifest.permission.CALL_PHONE)
                == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasContactsPermission() {
        return ContextCompat.checkSelfPermission(getContext(), Manifest.permission.READ_CONTACTS)
                == PackageManager.PERMISSION_GRANTED;
    }

    /** Find a contact's number by name, e.g. "Papa" -> Papa's phone number. */
    private String findNumberByName(String name) {
        if (!hasContactsPermission() || name == null || name.isEmpty()) return null;
        ContentResolver resolver = getContext().getContentResolver();
        Uri uri = Uri.withAppendedPath(
                ContactsContract.CommonDataKinds.Phone.CONTENT_FILTER_URI, Uri.encode(name));
        String[] projection = { ContactsContract.CommonDataKinds.Phone.NUMBER };
        try (Cursor cursor = resolver.query(uri, projection, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                return cursor.getString(0);
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @PluginMethod
    public void runCommand(PluginCall call) {
        String type = call.getString("action_type", "");
        String packageName = call.getString("package_name");
        String appName = call.getString("app_name");
        String phoneNumber = call.getString("phone_number");
        String contactName = call.getString("contact_name");
        String query = call.getString("query");

        try {
            switch (type) {
                case "OPEN_APP": {
                    Intent launch = null;
                    if (packageName != null && !packageName.isEmpty()) {
                        launch = getContext().getPackageManager().getLaunchIntentForPackage(packageName);
                    }
                    // Sirf naam mila ho (e.g. "WhatsApp") to launcher list mein
                    // us naam wali app dhoondo — khaali launcher intent se sahi
                    // app nahi khulti, isliye ye step zaroori hai.
                    if (launch == null && appName != null && !appName.isEmpty()) {
                        launch = findLaunchIntentByAppName(appName);
                    }
                    if (launch == null) {
                        call.reject("App nahi mili: " + (appName != null ? appName : packageName));
                        return;
                    }
                    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(launch);
                    JSObject ret = new JSObject();
                    ret.put("executed", true);
                    ret.put("action", "OPEN_APP");
                    call.resolve(ret);
                    return;
                }
                case "CALL": {
                    // "Call Papa" -> pehle contacts mein Papa ka number dhoondo.
                    // Contacts permission abhi nahi hai to pehle wahi maango,
                    // warna number kabhi nahi milega aur call reject ho jayegi.
                    if ((phoneNumber == null || phoneNumber.isEmpty())
                            && contactName != null && !contactName.isEmpty()
                            && !hasContactsPermission()) {
                        savedCall = call;
                        requestPermissionForAlias("contacts", call, "onContactsPermission");
                        return;
                    }
                    if ((phoneNumber == null || phoneNumber.isEmpty())
                            && contactName != null && !contactName.isEmpty()) {
                        phoneNumber = findNumberByName(contactName);
                    }
                    if (phoneNumber == null || phoneNumber.isEmpty()) {
                        call.reject("Number nahi mila. Pehle Papa ka number contacts mein save karo, ya number bolo.");
                        return;
                    }
                    savedCall = call;
                    if (!hasCallPermission()) {
                        requestPermissionForAlias("call", call, "onCallPermission");
                        return;
                    }
                    placeCall(call);
                    return;
                }
                case "SEARCH": {
                    if (query == null || query.isEmpty()) {
                        call.reject("Search ke liye query chahiye.");
                        return;
                    }
                    Intent web = new Intent(Intent.ACTION_VIEW,
                            Uri.parse("https://www.google.com/search?q=" + Uri.encode(query)));
                    web.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(web);
                    JSObject ret = new JSObject();
                    ret.put("executed", true);
                    ret.put("action", "SEARCH");
                    call.resolve(ret);
                    return;
                }
                default: {
                    call.reject("Ye device action abhi APK mein nahi bana hai: " + type);
                }
            }
        } catch (Exception e) {
            call.reject("Device action nahi chal paya: " + e.getMessage());
        }
    }

    private void placeCall(PluginCall call) {
        String phoneNumber = call.getString("phone_number");
        String contactName = call.getString("contact_name");
        if ((phoneNumber == null || phoneNumber.isEmpty())
                && contactName != null && !contactName.isEmpty()) {
            phoneNumber = findNumberByName(contactName);
        }
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            call.reject("Number nahi mila.");
            return;
        }
        // Direct call — Ram ko dialer mein number dabana nahi padega.
        Intent intent = new Intent(Intent.ACTION_CALL, Uri.parse("tel:" + Uri.encode(phoneNumber)));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        JSObject ret = new JSObject();
        ret.put("executed", true);
        ret.put("action", "CALL");
        ret.put("note", "Call lag gayi hai.");
        call.resolve(ret);
    }
}
