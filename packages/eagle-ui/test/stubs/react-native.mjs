// test stub for react-native: StyleSheet.create is identity, components are names, useColorScheme reads globalThis.__scheme
const comp = (n) => n;
export const ActivityIndicator = comp("ActivityIndicator"), Modal = comp("Modal"), Pressable = comp("Pressable"), ScrollView = comp("ScrollView"),
  Text = comp("Text"), TextInput = comp("TextInput"), View = comp("View");
export const StyleSheet = { create: (s) => s };
export const Platform = { OS: "android", select: (o) => o.android ?? o.default };
export const useColorScheme = () => globalThis.__scheme ?? null;
