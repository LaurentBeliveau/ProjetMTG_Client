import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import {useRouter} from 'expo-router';
import HeaderLogo from '../src/components/HeaderLogo';
import ActionButton from '../src/components/ActionButton';
import colors from '../src/theme/colors';
import {useTranslation} from '../src/i18n/I18nProvider';
import { useAuth } from '../src/context/AuthContext';

const ACTIONS = [
    { label: 'home.createGame', route: '/create' },
    { label: 'home.joinGame', route: '/join' },
    { label: 'home.myDecks', route: '/decks' },
    { label: 'home.stats', route: '/stats' },
    { label: 'home.follows', route: '/follows' },
];

export default function Home() {
    const {top, bottom} = useSafeAreaInsets();
    const router = useRouter();
    const {t, language, setLanguage} = useTranslation();
    const { user } = useAuth();

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'fr' : 'en');
    };

    const username = user?.username || t('home.guest');

    return (
        <LinearGradient colors={['#191714', '#0E0D0B']} style={styles.gradient}>
            <SafeAreaView style={[styles.safe, {paddingTop: top, paddingBottom: bottom}]}>

                <View style={[styles.userInfo, {top: top + 12, left: 24}]}>
                    <Text style={styles.welcomeText}>{t('home.welcome')}</Text>
                    <Text style={styles.usernameText}>{username}</Text>
                </View>

                <Pressable
                    onPress={() => router.push('/(auth)/logout')}
                    style={[styles.logout, {top: top + 12, right: 24}]}
                >
                    <Text style={styles.logoutText}>{t('home.logout')}</Text>
                </Pressable>

                <ScrollView
                    style={{width: '100%', flex: 1}}
                    contentContainerStyle={[
                        styles.scrollContent,
                        {paddingTop: top + 16, paddingBottom: bottom + 32},
                    ]}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.logoBlock}>
                        <HeaderLogo/>
                        <View style={styles.accentLine}/>
                    </View>

                    <View style={styles.quickActions}>
                        <View style={styles.buttons}>
                            {ACTIONS.map((action) => (
                                <ActionButton
                                    key={action.route}
                                    label={t(action.label)}
                                    onPress={() => router.push(action.route)}
                                />
                            ))}
                        </View>
                    </View>
                </ScrollView>

                <Pressable
                    onPress={toggleLanguage}
                    style={[styles.lang, {bottom: bottom + 36, right: 36}]}
                >
                    <Text style={styles.langText}>{t('home.languageToggle')}</Text>
                </Pressable>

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
        gap: 32,
    },
    scrollContent: {alignItems: 'center', gap: 24},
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
    logoBlock: {
        width: '100%',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    accentLine: {
        width: 120,
        height: 2,
        backgroundColor: colors.accent,
        opacity: 0.6,
        borderRadius: 1,
    },
    logout: {
        position: 'absolute',
        backgroundColor: colors.surface,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: colors.accent,
        zIndex: 10,
        shadowColor: colors.shadow,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 6},
        elevation: 6,
    },
    logoutText: {color: colors.text, fontWeight: '600', letterSpacing: 0.4},
    quickActions: {
        width: '85%',
        alignItems: 'center',
        gap: 12,
    },
    buttons: {
        width: '100%',
        gap: 16,
    },
    lang: {
        position: 'absolute',
        width: 50,
        height: 50,
        backgroundColor: colors.surface,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: colors.accent,
        shadowColor: colors.shadow,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 6},
        elevation: 6,
    },
    langText: {color: colors.text, fontWeight: '600', letterSpacing: 0.4},
});
