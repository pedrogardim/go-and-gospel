export default {
  expo: {
    name: "Go&Gospel",
    slug: "go-gospel",
    version: "1.0.1",
    orientation: "portrait",
    icon: "./sections/common/assets/images/icon.png",
    scheme: "gogospel",
    owner: "lightstand-io",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./sections/common/assets/images/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "io.lightstand.ide",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./sections/common/assets/images/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      permissions: ["INTERNET", "POST_NOTIFICATIONS"],
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
        },
      },
      package: "io.lightstand.ide",
      versionCode: 2,
    },
    web: {
      bundler: "metro",
      output: "single",
      favicon: "./sections/common/assets/images/favicon.png",
    },
    plugins: [
      "expo-router",
      "expo-localization",
      [
        "expo-notifications",
        {
          color: "#1E3A8A",
        },
      ],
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
