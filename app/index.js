import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import HeaderLogo from '../src/components/HeaderLogo';
import ActionButton from '../src/components/ActionButton';
import colors from '../src/theme/colors';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';

export default function Home() {
    const {top, bottom} = useSafeAreaInsets();
    const router = useRouter();
    const { user } = useAuth();

    return (<LinearGradient colors={['#191714', '#0E0D0B']} style={styles.gradient}>
        <SafeAreaView style={[styles.safe, {paddingTop: top, paddingBottom: bottom}]}>
            <View style={[styles.userInfo, {top: top + 12, left: 24}]}>
                <Text style={styles.welcomeText}>Bienvenue,</Text>
                <Text style={styles.usernameText}>{user?.username || 'Invité'}</Text>
            </View>
            <Pressable
                onPress={() => router.push('/(auth)/logout')}
                style={[styles.logout, {top: top + 12, right: 24}]}>
                <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
            <View style={styles.logoBlock}>
                <HeaderLogo/>
                <View style={styles.accentLine}/>
            </View>
            <View style={styles.buttons}>
                <ActionButton label="Create Game" onPress={() => router.push('/create')}/>
                <ActionButton label="Join Game" onPress={() => console.log('Join pressed')}/>
                <ActionButton label="My Decks" onPress={() => console.log('Decks pressed')}/>
                <ActionButton label="Stats" onPress={() => console.log('Stats pressed')}/>
                <ActionButton label="Friends" onPress={() => console.log('Friends pressed')}/>
            </View>
            <Pressable
                onPress={() => console.log('Toggle language')}
                style={[styles.lang, {bottom: bottom + 36, right: 36}]}>
                <Text style={styles.langText}>FR</Text>
            </Pressable>
        </SafeAreaView>
    </LinearGradient>);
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
