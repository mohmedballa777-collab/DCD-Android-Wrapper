import React, { useRef, useState, useEffect } from 'react';
import { ActivityIndicator, BackHandler, Image, Platform, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

const DCD_URL = 'https://mohmedballa777-collab.github.io/DCD/index.html';
const TECH_BLUE = '#0B3D91';

export default function App() {
  const webViewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={TECH_BLUE} />
      <WebView
        ref={webViewRef}
        source={{ uri: DCD_URL }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        cacheEnabled
        mixedContentMode="never"
        setSupportMultipleWindows={false}
        startInLoadingState
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
        onError={() => setLoading(false)}
        renderLoading={() => (
          <View style={styles.loader}>
            <Image source={require('./assets/icon.png')} style={styles.logo} resizeMode="contain" />
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        )}
      />
      {loading ? (
        <View pointerEvents="none" style={styles.loadingOverlay}>
          <Image source={require('./assets/icon.png')} style={styles.logo} resizeMode="contain" />
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: TECH_BLUE },
  webview: { flex: 1, backgroundColor: TECH_BLUE },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22, backgroundColor: TECH_BLUE },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 22, backgroundColor: TECH_BLUE },
  logo: { width: 150, height: 150 },
});
