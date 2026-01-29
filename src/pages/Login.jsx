import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { showMessage } from "react-native-flash-message";
import { BookMarked, Mail, Lock, ArrowRight } from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../styles/theme';

export default function Login({ navigation }) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();

    async function handleLogin() {
        if (!email || !senha) {
            showMessage({
                message: "Campos vazios",
                description: "Preencha e-mail e senha para continuar.",
                type: "warning",
            });
            return;
        }

        setLoading(true);
        try {
            await signIn(email, senha);
            navigation.replace('Main');
        } catch (err) {
            showMessage({
                message: "Falha no acesso",
                description: "E-mail ou senha incorretos.",
                type: "danger",
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <BookMarked size={48} color={theme.colors.primary} />
                    </View>
                    <Text style={styles.title}>Marcador</Text>
                    <Text style={styles.subtitle}>Sua jornada literária começa aqui.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputWrapper}>
                        <Mail size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Seu e-mail"
                            placeholderTextColor={theme.colors.textSecondary}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            onChangeText={setEmail}
                            value={email}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Lock size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Sua senha"
                            placeholderTextColor={theme.colors.textSecondary}
                            secureTextEntry
                            onChangeText={setSenha}
                            value={senha}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && { opacity: 0.7 }]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <View style={styles.buttonContent}>
                                <Text style={styles.buttonText}>ENTRAR AGORA</Text>
                                <ArrowRight size={20} color="#FFF" />
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Não tem uma conta?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={styles.link}>Criar conta gratuita</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: theme.colors.background,
        paddingHorizontal: 30,
        paddingBottom: 40,
        justifyContent: 'center'
    },
    header: {
        alignItems: 'center',
        marginBottom: 50,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 30,
        backgroundColor: theme.colors.accent,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontFamily: theme.fonts.title,
        color: theme.colors.text,
        fontSize: 36,
        textAlign: 'center'
    },
    subtitle: {
        fontFamily: theme.fonts.body,
        color: theme.colors.textSecondary,
        fontSize: 16,
        textAlign: 'center',
        marginTop: 8
    },
    form: {
        width: '100%',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: theme.colors.text,
        paddingVertical: 18,
        fontFamily: theme.fonts.body,
        fontSize: 16
    },
    button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 20,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    buttonText: {
        color: '#FFF',
        fontFamily: theme.fonts.title,
        fontSize: 16,
        letterSpacing: 1
    },
    footer: {
        marginTop: 40,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 5
    },
    footerText: {
        fontFamily: theme.fonts.body,
        color: theme.colors.textSecondary,
    },
    link: {
        color: theme.colors.primary,
        fontFamily: theme.fonts.title,
    }
});