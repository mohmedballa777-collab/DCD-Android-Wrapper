import React, { useRef, useState, useEffect } from 'react';
import { ActivityIndicator, Alert, BackHandler, Image, Linking, Platform, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Print from 'expo-print';

const DCD_URL = 'https://mohmedballa777-collab.github.io/DCD/index.html';
const TECH_BLUE = '#0B3D91';

export default function App() {
  const webViewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const [printing, setPrinting] = useState(false);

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

  const handleMessage = async (event) => {
    let message;
    try { message = JSON.parse(event.nativeEvent.data); } catch { return; }

    if (message.type === 'external' && message.url) {
      try {
        await Linking.openURL(message.url);
      } catch {
        Alert.alert('تعذر الفتح', 'تأكد من تثبيت واتساب على الجهاز.');
      }
      return;
    }

    if (message.type === 'print' && message.html && !printing) {
      setPrinting(true);
      try {
        await Print.printAsync({ html: message.html });
      } catch (error) {
        Alert.alert('تعذر فتح الطباعة', 'حدث خطأ أثناء تجهيز مستند PDF. حاول مرة أخرى.');
      } finally {
        setPrinting(false);
      }
    }
  };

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
        onMessage={handleMessage}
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
      {loading || printing ? (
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
