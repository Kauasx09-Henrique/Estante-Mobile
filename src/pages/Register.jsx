import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { showMessage } from "react-native-flash-message";
import { User, Mail, Lock, UserPlus, ArrowLeft } from 'lucide-react-native';
import { theme } from '../styles/theme';
import api from '../services/api';

export default function Register({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!nome || !email || !senha) {
      showMessage({
        message: "Dados incompletos",
        description: "Por favor, preencha todos os campos.",
        type: "warning",
      });
      return;
    }

    setLoading(true);
    try {
      await api.post('/register', {
        nome_utilizador: nome,
        email: email.toLowerCase().trim(),
        senha
      });

      showMessage({
        message: "Conta criada!",
        description: "Agora você já pode fazer seu login.",
        type: "success",
        backgroundColor: theme.colors.primary
      });

      navigation.navigate('Login');
    } catch (err) {
      showMessage({
        message: "Erro no cadastro",
        description: "Não foi possível criar sua conta. Verifique os dados.",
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
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <UserPlus size={40} color={theme.colors.primary} />
          </View>
          <Text style={styles.title}>Nova Conta</Text>
          <Text style={styles.subtitle}>Crie seu perfil e comece a organizar sua leitura hoje mesmo.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <User size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nome de utilizador"
              placeholderTextColor={theme.colors.textSecondary}
              onChangeText={setNome}
              value={nome}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Mail size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="E-mail"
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
              placeholder="Crie uma senha"
              placeholderTextColor={theme.colors.textSecondary}
              secureTextEntry
              onChangeText={setSenha}
              value={senha}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>CRIAR MINHA CONTA</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.footer}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.footerText}>
            Já possui uma conta? <Text style={styles.link}>Entrar</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 30,
    paddingTop: 60,
    paddingBottom: 40
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontFamily: theme.fonts.title,
    color: theme.colors.text,
    fontSize: 32,
    textAlign: 'center'
  },
  subtitle: {
    fontFamily: theme.fonts.body,
    color: theme.colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 20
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
  buttonText: {
    color: '#FFF',
    fontFamily: theme.fonts.title,
    fontSize: 16,
    letterSpacing: 1
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  footerText: {
    fontFamily: theme.fonts.body,
    color: theme.colors.textSecondary,
    fontSize: 14
  },
  link: {
    color: theme.colors.primary,
    fontFamily: theme.fonts.title,
  }
});