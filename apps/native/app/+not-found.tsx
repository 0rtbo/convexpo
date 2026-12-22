import { Link, Stack } from "expo-router";
import { Button } from "heroui-native";
import { Text, View } from "react-native";

export default function NotFoundScreen() {
	return (
		<>
			<Stack.Screen options={{ title: "" }} />
			<View className="pb-safe flex-1 gap-4 px-8">
				<View className="flex-1 justify-end">
					<Text className="text-foreground text-6xl font-extrabold">404</Text>
					<Text className="text-muted">This page doesn't exist.</Text>
				</View>
				<Link href="/" asChild>
					<Button className="w-full" size="lg">
						<Button.Label>Go Home</Button.Label>
					</Button>
				</Link>
			</View>
		</>
	);
}
