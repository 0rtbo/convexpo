import { Stack } from "expo-router";

import { useNavigationOptions } from "@/hooks/useNavigationOptions";

// Without this, expo-router opens the email modal first and skips the landing screen.
export const unstable_settings = {
	anchor: "landing",
};

export default function AuthLayout() {
	const { standard } = useNavigationOptions();
	return (
		<Stack screenOptions={standard}>
			<Stack.Screen
				name="landing"
				options={{
					title: "",
				}}
			/>
			<Stack.Screen
				name="email"
				options={{
					headerShown: false,
					presentation: "modal",
				}}
			/>
		</Stack>
	);
}
