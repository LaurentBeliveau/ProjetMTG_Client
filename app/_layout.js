import React from 'react';
import {Stack} from 'expo-router';
import {I18nProvider} from '../src/i18n/I18nProvider';

export default function RootLayout() {
    return (
        <I18nProvider>
            <Stack screenOptions={{headerShown: false}}/>
        </I18nProvider>
    );
}
