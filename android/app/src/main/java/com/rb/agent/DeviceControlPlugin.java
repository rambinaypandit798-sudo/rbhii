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
