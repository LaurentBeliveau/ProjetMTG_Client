import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import colors from '../../src/theme/colors';
import {useTranslation} from '../../src/i18n/I18nProvider';

export default function DecksScreen() {
    const {t} = useTranslation();

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>{t('decks.title')}</Text>
            <Text style={styles.body}>{t('decks.body')}</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 24
    },
    title: {color: colors.text, fontSize: 24, fontWeight: '700', marginBottom: 12},
    body: {color: colors.secondaryText, fontSize: 16, textAlign: 'center'}
});
