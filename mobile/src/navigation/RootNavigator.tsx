import { Text } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import SearchScreen from "../screens/SearchScreen";
import TrackingScreen from "../screens/TrackingScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import TicketsScreen from "../screens/TicketsScreen";
import AccountScreen from "../screens/AccountScreen";
import LineDetailsScreen from "../screens/LineDetailsScreen";
import { colors } from "../theme/tokens";

export type RootStackParamList = {
  MainTabs: undefined;
  LineDetails: { lineId: string };
};

export type TabParamList = {
  Buscar: undefined;
  Rastreamento: undefined;
  Favoritos: undefined;
  Passagens: undefined;
  Conta: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Buscar: "🔍",
  Rastreamento: "🚌",
  Favoritos: "★",
  Passagens: "🎫",
  Conta: "👤",
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarIcon: () => <></>,
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 11, fontWeight: "600" }}>
            {TAB_ICONS[route.name]} {route.name}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Buscar" component={SearchScreen} options={{ title: "BusRoute" }} />
      <Tab.Screen name="Rastreamento" component={TrackingScreen} />
      <Tab.Screen name="Favoritos" component={FavoritesScreen} />
      <Tab.Screen name="Passagens" component={TicketsScreen} />
      <Tab.Screen name="Conta" component={AccountScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="LineDetails"
          component={LineDetailsScreen}
          options={{
            title: "Detalhes da linha",
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: "#fff",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
