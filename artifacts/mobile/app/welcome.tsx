import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type Screen = "welcome" | "signup" | "signin";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export default function WelcomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const { setUser } = useApp();

  const [screen, setScreen] = useState<Screen>("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [ageChecked, setAgeChecked] = useState(false);
  const [error, setError] = useState("");

  const glowAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleCreateAccount = () => {
    setError("");
    if (!name.trim()) { setError("Please enter your name"); return; }
    if (!email.includes("@")) { setError("Please enter a valid email"); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (!ageChecked) { setError("Please confirm you are 13 or older"); return; }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setUser({
      id: generateId(),
      name: name.trim(),
      email,
      isGuest: false,
      onboardingComplete: false,
      coins: 50,
      ownedItems: [],
      equippedItems: [],
    });
    router.replace("/onboarding/sport");
  };

  const handleSignIn = () => {
    setError("");
    if (!email.includes("@")) { setError("Please enter a valid email"); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setUser({
      id: generateId(),
      name: email.split("@")[0],
      email,
      isGuest: false,
      onboardingComplete: false,
      coins: 50,
      ownedItems: [],
      equippedItems: [],
    });
    router.replace("/onboarding/sport");
  };

  const handleGuest = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUser({
      id: generateId(),
      name: "Athlete",
      email: "",
      isGuest: true,
      onboardingComplete: false,
      coins: 50,
      ownedItems: [],
      equippedItems: [],
    });
    router.replace("/onboarding/sport");
  };

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.1] });

  if (screen === "welcome") {
    return (
      <View style={[styles.container, { backgroundColor: colors.navyDeep }]}>
        <Animated.View style={[styles.glowCircle, { opacity: glowOpacity, backgroundColor: colors.orange, position: "absolute", top: -100, alignSelf: "center" }]} />

        <View style={[styles.welcomeContent, { paddingTop: topPad + 40, paddingBottom: bottomPad + 20 }]}>
          <View style={styles.logoArea}>
            <View style={[styles.logoMark, { backgroundColor: colors.orange, borderRadius: 24 }]}>
              <Ionicons name="flash" size={40} color="#fff" />
            </View>
            <Text style={[styles.appName, { color: "#fff", fontFamily: "Inter_700Bold" }]}>MOMENTUM</Text>
            <Text style={[styles.tagline, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" }]}>
              Build the habits. Run the routines.{"\n"}Level up your athlete.
            </Text>
          </View>

          <View style={styles.statsRow}>
            {[["50K+", "Athletes"], ["30", "Day avg streak"], ["#1", "Sport habits app"]].map(([num, label]) => (
              <View key={label} style={styles.stat}>
                <Text style={[styles.statNum, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>{num}</Text>
                <Text style={[styles.statLabel, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.buttonsArea}>
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: colors.orange, borderRadius: colors.radius }]}
              onPress={() => setScreen("signup")}
              activeOpacity={0.85}
            >
              <Text style={[styles.primaryBtnText, { fontFamily: "Inter_700Bold" }]}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryBtn, { borderColor: "rgba(255,255,255,0.25)", borderRadius: colors.radius }]}
              onPress={() => setScreen("signin")}
              activeOpacity={0.85}
            >
              <Text style={[styles.secondaryBtnText, { fontFamily: "Inter_500Medium" }]}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleGuest} activeOpacity={0.7}>
              <Text style={[styles.guestText, { color: "rgba(255,255,255,0.45)", fontFamily: "Inter_400Regular" }]}>
                Continue as Guest
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: colors.navyDeep }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.formScroll,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={() => setScreen("welcome")} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.logoSmall}>
          <View style={[styles.logoMarkSmall, { backgroundColor: colors.orange, borderRadius: 16 }]}>
            <Ionicons name="flash" size={24} color="#fff" />
          </View>
          <Text style={[styles.appNameSmall, { color: "#fff", fontFamily: "Inter_700Bold" }]}>MOMENTUM</Text>
        </View>

        <Text style={[styles.formTitle, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
          {screen === "signup" ? "Create your account" : "Welcome back"}
        </Text>
        <Text style={[styles.formSubtitle, { color: "rgba(255,255,255,0.55)", fontFamily: "Inter_400Regular" }]}>
          {screen === "signup" ? "Join thousands of athletes building better habits" : "Sign in to continue your streak"}
        </Text>

        <View style={styles.socialButtons}>
          <TouchableOpacity style={[styles.socialBtn, { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: colors.radius }]}>
            <Ionicons name="logo-apple" size={20} color="#fff" />
            <Text style={[styles.socialBtnText, { fontFamily: "Inter_500Medium" }]}>
              Continue with Apple
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.socialBtn, { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: colors.radius }]}>
            <Ionicons name="logo-google" size={20} color="#fff" />
            <Text style={[styles.socialBtnText, { fontFamily: "Inter_500Medium" }]}>
              Continue with Google
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: "rgba(255,255,255,0.15)" }]} />
          <Text style={[styles.dividerText, { color: "rgba(255,255,255,0.4)", fontFamily: "Inter_400Regular" }]}>or</Text>
          <View style={[styles.dividerLine, { backgroundColor: "rgba(255,255,255,0.15)" }]} />
        </View>

        <View style={styles.form}>
          {screen === "signup" && (
            <View style={styles.inputWrapper}>
              <Text style={[styles.inputLabel, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium" }]}>First Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.15)", fontFamily: "Inter_400Regular" }]}
                placeholder="Your first name"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium" }]}>Email</Text>
            <TextInput
              style={[styles.input, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.15)", fontFamily: "Inter_400Regular" }]}
              placeholder="you@example.com"
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium" }]}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, styles.passwordInput, { backgroundColor: "rgba(255,255,255,0.08)", color: "#fff", borderRadius: colors.radius, borderColor: "rgba(255,255,255,0.15)", fontFamily: "Inter_400Regular" }]}
                placeholder="Min 8 characters"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete={screen === "signup" ? "new-password" : "current-password"}
              />
              <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((p) => !p)}>
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="rgba(255,255,255,0.5)" />
              </Pressable>
            </View>
          </View>

          {screen === "signup" && (
            <TouchableOpacity style={styles.ageCheck} onPress={() => setAgeChecked((c) => !c)}>
              <View style={[styles.checkbox, { borderColor: ageChecked ? colors.orange : "rgba(255,255,255,0.3)", backgroundColor: ageChecked ? colors.orange : "transparent", borderRadius: 6 }]}>
                {ageChecked && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={[styles.ageText, { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" }]}>
                I am at least 13 years old
              </Text>
            </TouchableOpacity>
          )}

          {error ? (
            <Text style={[styles.error, { fontFamily: "Inter_400Regular" }]}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.orange, borderRadius: colors.radius, marginTop: 8 }]}
            onPress={screen === "signup" ? handleCreateAccount : handleSignIn}
            activeOpacity={0.85}
          >
            <Text style={[styles.primaryBtnText, { fontFamily: "Inter_700Bold" }]}>
              {screen === "signup" ? "Create Account" : "Sign In"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen(screen === "signup" ? "signin" : "signup")}>
            <Text style={[styles.switchText, { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" }]}>
              {screen === "signup" ? "Already have an account? " : "Don't have an account? "}
              <Text style={{ color: colors.orange, fontFamily: "Inter_600SemiBold" }}>
                {screen === "signup" ? "Sign In" : "Sign Up"}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowCircle: {
    width: 400,
    height: 400,
    borderRadius: 200,
  },
  welcomeContent: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  logoArea: { alignItems: "center", gap: 16 },
  logoMark: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  appName: { fontSize: 36, letterSpacing: 4 },
  tagline: { fontSize: 16, textAlign: "center", lineHeight: 26 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 40,
  },
  stat: { alignItems: "center", gap: 4 },
  statNum: { fontSize: 22 },
  statLabel: { fontSize: 11, textAlign: "center" },
  buttonsArea: { gap: 14, alignItems: "center" },
  primaryBtn: {
    width: "100%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 17 },
  secondaryBtn: {
    width: "100%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  secondaryBtnText: { color: "rgba(255,255,255,0.8)", fontSize: 17 },
  guestText: { fontSize: 15, textDecorationLine: "underline" },
  formScroll: { paddingHorizontal: 24 },
  backBtn: { marginBottom: 24 },
  logoSmall: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 32 },
  logoMarkSmall: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  appNameSmall: { fontSize: 20, letterSpacing: 3 },
  formTitle: { fontSize: 26, marginBottom: 8 },
  formSubtitle: { fontSize: 15, lineHeight: 22, marginBottom: 28 },
  socialButtons: { gap: 12, marginBottom: 20 },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  socialBtnText: { color: "#fff", fontSize: 15 },
  divider: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 13 },
  form: { gap: 16 },
  inputWrapper: { gap: 8 },
  inputLabel: { fontSize: 13 },
  input: {
    height: 52,
    paddingHorizontal: 16,
    fontSize: 15,
    borderWidth: 1,
  },
  passwordRow: { position: "relative" },
  passwordInput: { paddingRight: 50 },
  eyeBtn: { position: "absolute", right: 14, top: 0, bottom: 0, justifyContent: "center" },
  ageCheck: { flexDirection: "row", alignItems: "center", gap: 12 },
  checkbox: { width: 22, height: 22, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  ageText: { flex: 1, fontSize: 13, lineHeight: 20 },
  error: { color: "#EF4444", fontSize: 13, textAlign: "center" },
  switchText: { textAlign: "center", fontSize: 14 },
});
