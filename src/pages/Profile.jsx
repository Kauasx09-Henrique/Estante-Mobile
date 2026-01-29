import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert, Modal, TextInput, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { showMessage } from "react-native-flash-message";
import { LogOut, User, Mail, Lock, Camera, X, Check, ChevronRight, UserPlus, Trash2 } from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../styles/theme';
import api from '../services/api';

export default function Profile() {
    const { user, signOut, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    
    const [currentAvatar, setCurrentAvatar] = useState(null);
    const [avatarKey, setAvatarKey] = useState(Date.now());

    const [stats, setStats] = useState({ totalBooks: 0, reading: 0, pagesRead: 0 });
    
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editData, setEditData] = useState({ nome: '', email: '', senha: '' });

    const [friends, setFriends] = useState([]);
    const [friendModalVisible, setFriendModalVisible] = useState(false);
    const [newFriendEmail, setNewFriendEmail] = useState('');

    useFocusEffect(
        useCallback(() => {
            loadData();
            setEditData({ nome: user?.nome_utilizador || '', email: user?.email || '', senha: '' });
            
            if (user?.avatar_url) {
                setCurrentAvatar(user.avatar_url);
            }
        }, [user])
    );

    async function loadData() {
        try {
            const [resEstante, resAmigos] = await Promise.all([
                api.get('/estante'),
                api.get('/amigos')
            ]);

            const books = resEstante.data;
            const total = books.length;
            const lendo = books.filter(b => b.status === 'Lendo').length;
            const paginas = books.reduce((acc, curr) => acc + (parseInt(curr.pagina_atual) || 0), 0);
            setStats({ totalBooks: total, reading: lendo, pagesRead: paginas });

            setFriends(resAmigos.data);
        } catch (error) {
            console.log(error);
        }
    }

    const handlePickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
            return showMessage({
                message: "Permissão Negada",
                description: "Precisamos de acesso à galeria.",
                type: "warning",
                icon: "warning"
            });
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setCurrentAvatar(result.assets[0].uri); 
            setAvatarKey(Date.now()); 
            uploadAvatar(result.assets[0].uri);
        }
    };

    const uploadAvatar = async (uri) => {
        setLoading(true);
        const formData = new FormData();
        const filename = uri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append('avatar', {
            uri: uri,
            name: filename,
            type: type,
        });

        try {
            const response = await api.patch('/usuarios/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            
            if (updateUser) await updateUser(response.data);
            setCurrentAvatar(response.data.url_avatar);
            setAvatarKey(Date.now());

            showMessage({
                message: "Foto Atualizada!",
                type: "success",
                icon: "success",
                backgroundColor: theme.colors.primary,
            });

        } catch (error) {
            setCurrentAvatar(user?.avatar_url); 
            showMessage({
                message: "Erro no Upload",
                description: "Verifique a conexão.",
                type: "danger",
                icon: "danger"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        if (!editData.nome || !editData.email) {
            return showMessage({ message: "Nome e Email são obrigatórios.", type: "warning" });
        }
        
        setLoading(true);
        try {
            const payload = { nome_utilizador: editData.nome, email: editData.email };
            if (editData.senha) payload.senha = editData.senha;

            const response = await api.put(`/usuarios/${user.id}`, payload);
            
            setEditModalVisible(false);
            if (updateUser) updateUser(response.data);

            showMessage({
                message: "Perfil Salvo!",
                type: "success",
                icon: "success",
                backgroundColor: theme.colors.primary,
            });

        } catch (error) {
            showMessage({ message: "Erro ao atualizar perfil.", type: "danger" });
        } finally {
            setLoading(false);
        }
    };

    async function handleAddFriend() {
        if (!newFriendEmail) return;

        setLoading(true);
        try {
            await api.post('/amigos', { email: newFriendEmail });
            setFriendModalVisible(false);
            setNewFriendEmail('');
            loadData();
            showMessage({ message: "Amigo adicionado!", type: "success", backgroundColor: theme.colors.primary });
        } catch (error) {
            const msg = error.response?.data?.error || "Erro ao adicionar amigo.";
            showMessage({ message: msg, type: "danger" });
        } finally {
            setLoading(false);
        }
    }

    async function handleRemoveFriend(id, nome) {
        Alert.alert(
            "Remover Amigo",
            `Deseja remover ${nome}?`,
            [
                { text: "Cancelar" },
                { 
                    text: "Remover", 
                    onPress: async () => {
                        try {
                            await api.delete(`/amigos/${id}`);
                            loadData();
                            showMessage({ message: "Amigo removido.", type: "info" });
                        } catch (err) {
                            showMessage({ message: "Erro ao remover.", type: "danger" });
                        }
                    }
                }
            ]
        );
    }

    const getAvatarUri = () => {
        if (currentAvatar) {
            if (currentAvatar.startsWith('file://')) return { uri: currentAvatar };
            const separator = currentAvatar.includes('?') ? '&' : '?';
            return { uri: `${currentAvatar}${separator}t=${avatarKey}` };
        }
        return { uri: `https://ui-avatars.com/api/?name=${user?.nome_utilizador || 'User'}&background=0F172A&color=fff&size=256` };
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Meu Perfil</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.profileCard}>
                    <TouchableOpacity onPress={handlePickImage} style={styles.avatarContainer}>
                        <Image key={avatarKey} source={getAvatarUri()} style={styles.avatar} />
                        <View style={styles.cameraBadge}>
                            {loading ? <ActivityIndicator size="small" color="#FFF" /> : <Camera size={14} color="#FFF" />}
                        </View>
                    </TouchableOpacity>
                    
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{user?.nome_utilizador || 'Leitor'}</Text>
                        <Text style={styles.userRole}>{user?.email}</Text>
                    </View>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{stats.totalBooks}</Text>
                        <Text style={styles.statLabel}>Livros</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{stats.reading}</Text>
                        <Text style={styles.statLabel}>Lendo</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{stats.pagesRead}</Text>
                        <Text style={styles.statLabel}>Páginas</Text>
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Amigos ({friends.length})</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.friendsList}>
                        <TouchableOpacity style={styles.addFriendBtn} onPress={() => setFriendModalVisible(true)}>
                            <UserPlus size={20} color={theme.colors.primary} />
                        </TouchableOpacity>

                        {friends.map(friend => (
                            <TouchableOpacity 
                                key={friend.id} 
                                style={styles.friendItem} 
                                onLongPress={() => handleRemoveFriend(friend.id, friend.nome_utilizador)}
                            >
                                <Image 
                                    source={{ uri: friend.url_avatar || `https://ui-avatars.com/api/?name=${friend.nome_utilizador}&background=random` }} 
                                    style={styles.friendAvatar} 
                                />
                                <Text style={styles.friendName} numberOfLines={1}>{friend.nome_utilizador}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.menuSection}>
                    <TouchableOpacity style={styles.menuItem} onPress={() => setEditModalVisible(true)}>
                        <View style={styles.menuIconBg}><User size={20} color="#0F172A" /></View>
                        <Text style={styles.menuText}>Editar Dados Pessoais</Text>
                        <ChevronRight size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
                    <LogOut size={20} color={theme.colors.error} />
                    <Text style={styles.logoutText}>Sair da Conta</Text>
                </TouchableOpacity>
            </ScrollView>

            <Modal animationType="slide" transparent={true} visible={editModalVisible}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Editar Perfil</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}><X size={24} color="#64748B" /></TouchableOpacity>
                        </View>
                        <Text style={styles.label}>Nome</Text>
                        <View style={styles.inputContainer}>
                            <User size={20} color="#94A3B8" />
                            <TextInput style={styles.input} value={editData.nome} onChangeText={t => setEditData({ ...editData, nome: t })} />
                        </View>
                        <Text style={styles.label}>E-mail</Text>
                        <View style={styles.inputContainer}>
                            <Mail size={20} color="#94A3B8" />
                            <TextInput style={styles.input} value={editData.email} onChangeText={t => setEditData({ ...editData, email: t })} keyboardType="email-address" />
                        </View>
                        <Text style={styles.label}>Senha (Opcional)</Text>
                        <View style={styles.inputContainer}>
                            <Lock size={20} color="#94A3B8" />
                            <TextInput style={styles.input} placeholder="Nova senha" secureTextEntry value={editData.senha} onChangeText={t => setEditData({ ...editData, senha: t })} />
                        </View>
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={loading}>
                            {loading ? <ActivityIndicator color="#FFF" /> : (
                                <>
                                    <Check size={20} color="#FFF" />
                                    <Text style={styles.saveBtnText}>Salvar Alterações</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal animationType="fade" transparent={true} visible={friendModalVisible}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { minHeight: 'auto' }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Adicionar Amigo</Text>
                            <TouchableOpacity onPress={() => setFriendModalVisible(false)}><X size={24} color="#64748B" /></TouchableOpacity>
                        </View>
                        <Text style={styles.label}>E-mail do Amigo</Text>
                        <View style={styles.inputContainer}>
                            <Mail size={20} color="#94A3B8" />
                            <TextInput 
                                style={styles.input} 
                                placeholder="exemplo@email.com"
                                value={newFriendEmail} 
                                onChangeText={setNewFriendEmail} 
                                keyboardType="email-address" 
                                autoCapitalize="none"
                            />
                        </View>
                        <TouchableOpacity style={styles.saveBtn} onPress={handleAddFriend} disabled={loading}>
                            {loading ? <ActivityIndicator color="#FFF" /> : (
                                <>
                                    <UserPlus size={20} color="#FFF" />
                                    <Text style={styles.saveBtnText}>Adicionar</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: { padding: 25, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', backgroundColor: '#FFFFFF', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontFamily: theme.fonts.title, color: '#0F172A' },
    content: { padding: 25 },
    profileCard: { alignItems: 'center', marginBottom: 30 },
    avatarContainer: { position: 'relative', marginBottom: 15 },
    avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#F1F5F9' },
    cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: theme.colors.primary, padding: 8, borderRadius: 20, borderWidth: 2, borderColor: '#FFF' },
    userInfo: { alignItems: 'center' },
    userName: { fontSize: 22, fontFamily: theme.fonts.title, color: '#0F172A', marginBottom: 5 },
    userRole: { fontSize: 14, color: '#64748B' },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderRadius: 16, padding: 20, marginBottom: 30, borderWidth: 1, borderColor: '#F1F5F9' },
    statItem: { alignItems: 'center', flex: 1 },
    statNumber: { fontSize: 18, fontFamily: theme.fonts.title, color: theme.colors.primary },
    statLabel: { fontSize: 12, color: '#64748B' },
    divider: { width: 1, backgroundColor: '#E2E8F0' },
    sectionContainer: { marginBottom: 30 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    sectionTitle: { fontSize: 16, fontFamily: theme.fonts.title, color: '#0F172A' },
    friendsList: { flexDirection: 'row' },
    friendItem: { alignItems: 'center', marginRight: 15, width: 60 },
    friendAvatar: { width: 50, height: 50, borderRadius: 25, marginBottom: 5 },
    friendName: { fontSize: 10, color: '#64748B', textAlign: 'center' },
    addFriendBtn: { width: 50, height: 50, borderRadius: 25, borderStyle: 'dashed', borderWidth: 2, borderColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    menuSection: { marginBottom: 30 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    menuIconBg: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    menuText: { flex: 1, fontSize: 16, color: '#0F172A', fontFamily: theme.fonts.title },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
    logoutText: { marginLeft: 10, color: theme.colors.error, fontFamily: theme.fonts.title },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, minHeight: '60%', paddingBottom: 40 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    modalTitle: { fontSize: 20, fontFamily: theme.fonts.title, color: '#0F172A' },
    label: { fontSize: 14, color: '#64748B', marginBottom: 8, marginTop: 10 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: '#E2E8F0' },
    input: { flex: 1, marginLeft: 10, color: '#0F172A' },
    saveBtn: { backgroundColor: theme.colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12, marginTop: 30 },
    saveBtnText: { color: '#FFF', fontFamily: theme.fonts.title, marginLeft: 10 }
});