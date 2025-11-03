import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import {useRouter} from 'expo-router';
import HeaderLogo from '../src/components/HeaderLogo';
import ActionButton from '../src/components/ActionButton';
import colors from '../src/theme/colors';
import Dialog from '../src/components/DialogPopUp';
import {useTranslation} from '../src/i18n/I18nProvider';
import { useAuth } from '../src/context/AuthContext';

export default function Home() {
    const {top, bottom} = useSafeAreaInsets();
    const [foundOpen, setFoundOpen] = useState(false);
    const router = useRouter();
    const {t, language, setLanguage} = useTranslation();
    const { user } = useAuth();

    const dialogUserName = useMemo(() => user?.username || 'UserTest', [user]);

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'fr' : 'en');
    };

    return (
        <LinearGradient colors={['#191714', '#0E0D0B']} style={styles.gradient}>
            <SafeAreaView style={[styles.safe, {paddingTop: top, paddingBottom: bottom}]}>
                <View style={[styles.userInfo, {top: top + 12, left: 24}]}>
                    <Text style={styles.welcomeText}>Bienvenue,</Text>
                    <Text style={styles.usernameText}>{user?.username || 'Invité'}</Text>
                </View>
                <Pressable
                    onPress={() => router.push('/(auth)/logout')}
                    style={[styles.logout, {top: top + 12, right: 24}]}
                >
                    <Text style={styles.logoutText}>{t('home.logout')}</Text>
                </Pressable>
                <View style={styles.logoBlock}>
                    <HeaderLogo/>
                    <View style={styles.accentLine}/>
                </View>
                <View style={styles.buttons}>
                    <ActionButton label={t('home.createGame')} onPress={() => router.push('/create')}/>
                    <ActionButton label={t('home.joinGame')} onPress={() => router.push('/join')}/>
                    <ActionButton label={t('home.myDecks')} onPress={() => console.log('Decks pressed')}/>
                    <ActionButton label={t('home.stats')} onPress={() => console.log('Stats pressed')}/>
                    <ActionButton label={t('home.friends')} onPress={() => console.log('Friends pressed')}/>
                </View>
                <Pressable
                    onPress={toggleLanguage}
                    style={[styles.lang, {bottom: bottom + 36, right: 36}]}
                >
                    <Text style={styles.langText}>{t('home.languageToggle')}</Text>
                </Pressable>
                <Dialog
                    visible={foundOpen}
                    onClose={() => setFoundOpen(false)}
                    title={t('home.dialog.title', {name: dialogUserName})}
                    actions={[
                        {label: t('home.dialog.viewStats'), variant: 'ghost', onPress: () => console.log('stats')},
                        {label: t('home.dialog.addFriend'), variant: 'primary', onPress: () => console.log('add friend')}
                    ]}
                />
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: {flex: 1},
    safe: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        gap: 32
    },
    userInfo: {
        position: 'absolute',
        zIndex: 10,
    },
    welcomeText: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
    },
    usernameText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.4,
    },
    logout: {
        position: 'absolute',
        backgroundColor: colors.surface,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        zIndex: 10,
        shadowColor: colors.shadow,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 6},
        elevation: 6
    },
    logoutText: {color: colors.text, fontWeight: '600', letterSpacing: 0.4},
    logoBlock: {
        width: '100%',
        alignItems: 'center',
        gap: 12,
        flexGrow: 1,
        justifyContent: 'center'
    },
    accentLine: {
        width: 120,
        height: 2,
        backgroundColor: colors.accent,
        opacity: 0.6,
        borderRadius: 1
    },
    buttons: {
        width: '80%',
        gap: 20,
        marginBottom: 120,
        alignSelf: 'center'
    },
    lang: {
        position: 'absolute',
        width: 50,
        height: 50,
        backgroundColor: colors.surface,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.shadow,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 6},
        elevation: 6
    },
    langText: {color: colors.text, fontWeight: '600', letterSpacing: 0.4}
});
