import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { I18nProvider } from '../src/i18n/I18nProvider';

function RootLayoutNav() {
    const { user, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!user && !inAuthGroup) {
            router.replace('/(auth)/login');
        } else if (user && inAuthGroup) {
            router.replace('/');
        }
    }, [user, segments, isLoading, router]);

    useEffect(() => {
        const lockOrientation = async () => {
            const inGameRoute = segments.includes('game');
            try {
                if (inGameRoute) {
                    await ScreenOrientation.unlockAsync();
                } else {
                    await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
                }
            } catch (err) {
                console.warn('Failed to update orientation lock:', err);
            }
        };

        lockOrientation();
    }, [segments]);

    return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
    return (
        <I18nProvider>
            <AuthProvider>
                <RootLayoutNav />
            </AuthProvider>
        </I18nProvider>
    );
}
