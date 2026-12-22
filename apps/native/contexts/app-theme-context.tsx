import { StatusBar } from "expo-status-bar";
import type React from "react";
import { createContext, useCallback, useContext, useMemo } from "react";
import { Uniwind, useUniwind } from "uniwind";

type ThemeName = "light" | "dark";

type AppThemeContextType = {
	currentTheme: string;
	isLight: boolean;
	isDark: boolean;
	setTheme: (theme: ThemeName) => void;
	toggleTheme: () => void;
};

// ctx
const AppThemeContext = createContext<AppThemeContextType | undefined>(
	undefined,
);

// ctx hook
export function useAppTheme() {
	const context = useContext(AppThemeContext);
	if (!context) {
		throw new Error("useAppTheme must be used within AppThemeProvider");
	}
	return context;
}

export const AppThemeProvider = ({
	children,
}: {
	children: React.ReactNode;
}) => {
	const { theme } = useUniwind();
	// derrived
	const isLight = useMemo(() => {
		return theme === "light";
	}, [theme]);

	const isDark = useMemo(() => {
		return theme === "dark";
	}, [theme]);
	// fns
	const setTheme = useCallback((newTheme: ThemeName) => {
		Uniwind.setTheme(newTheme);
	}, []);

	const toggleTheme = useCallback(() => {
		Uniwind.setTheme(theme === "light" ? "dark" : "light");
	}, [theme]);

	const value = useMemo(
		() => ({ currentTheme: theme, isLight, isDark, setTheme, toggleTheme }),
		[theme, isLight, isDark, setTheme, toggleTheme],
	);
	// return
	return (
		<AppThemeContext.Provider value={value}>
			<StatusBar style={isDark ? "light" : "dark"} />
			{children}
		</AppThemeContext.Provider>
	);
};
