export default {
  expo: {
    name: "gogospel-app",
    slug: "gogospel-app",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./shared/assets/images/icon.png",
    scheme: "myapp",
    owner: "lightstand-io",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./shared/assets/images/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "io.lightstand.gogospel",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./shared/assets/images/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      permissions: ["INTERNET"],
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
        },
      },
      package: "io.lightstand.gogospel",
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./shared/assets/images/favicon.png",
    },
    plugins: [
      "expo-router",
      "expo-localization",
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme: "com.googleusercontent.apps.1043778515487-g4ure5fkvg3a7d7mbd3mr63s42m7930f",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
      eas: {
        projectId: "c623c1c1-eb37-481e-b4fc-02a9838bc746",
      },
    },
  },
};
