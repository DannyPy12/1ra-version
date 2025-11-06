import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../Backend/supabaseClient';

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;
type Props = { navigation: RegisterScreenNavigationProp };

const { height } = Dimensions.get('window');

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    try {
      setLoading(true);
      // 👇 Crear cuenta con Supabase
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: 'https://example.com/verify', // opcional, puedes dejarlo vacío
          data: { name, role: 'customer' },
        },
      });

      if (error) throw error;

      // 🔥 Si Supabase requiere verificación, data.user será null
      const userId = data?.user?.id;

      if (!userId) {
        Alert.alert(
          'Verifica tu correo',
          'Te hemos enviado un enlace de confirmación. Revisa tu bandeja y verifica tu cuenta antes de iniciar sesión.',
          [
            {
              text: 'Ir a Login',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );
        return;
      }

      // Si no hay verificación de correo (modo desarrollo), insertamos perfil directamente
      const { error: insertError } = await supabase.from('profiles').insert([
        { id: userId, email, name, role: 'customer' },
      ]);

      if (insertError) throw insertError;

      Alert.alert(
        'Cuenta creada',
        'Tu cuenta ha sido creada correctamente. Ahora puedes iniciar sesión.',
        [{ text: 'Ir a Login', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err: any) {
      console.error('Error registro:', err.message);
      Alert.alert('Error', 'No se pudo crear la cuenta. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const toggleShowPassword = () => setShowPassword(!showPassword);
  const toggleShowConfirmPassword = () => setShowConfirmPassword(!showConfirmPassword);

  const isFormValid =
    name && email && password && confirmPassword && password === confirmPassword;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.headerTitle}>Crear Cuenta</Text>
          <Text style={styles.headerSubtitle}>Únete a nuestra familia PizzaSO</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <View style={styles.progressContainer}>
            <View style={styles.progressStep}>
              <View style={[styles.stepDot, styles.stepActive]} />
              <Text style={styles.stepText}>Información</Text>
            </View>
            <View style={styles.progressLine} />
            <View style={styles.progressStep}>
            </View>
          </View>

          {/* Campos del formulario */}
          <View style={styles.form}>
            <InputField
              label="Nombre Completo"
              icon="person-outline"
              placeholder="Ingresa tu nombre completo"
              value={name}
              onChangeText={setName}
            />

            <InputField
              label="Email"
              icon="mail-outline"
              placeholder="tu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />

            <PasswordField
              label="Contraseña"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChangeText={setPassword}
              showPassword={showPassword}
              toggleShowPassword={toggleShowPassword}
              isInvalid={password.length > 0 && password.length < 6}
              errorText="La contraseña es muy corta"
            />

            <PasswordField
              label="Confirmar Contraseña"
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              showPassword={showConfirmPassword}
              toggleShowPassword={toggleShowConfirmPassword}
              isInvalid={confirmPassword && password !== confirmPassword}
              errorText="Las contraseñas no coinciden"
            />

            {/* Botón Registrar */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                loading && styles.buttonDisabled,
                !isFormValid && styles.buttonInactive,
              ]}
              onPress={handleRegister}
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.registerButtonText}>Crear Cuenta</Text>
                  <Text style={styles.buttonSubtext}>y comenzar a ordenar</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.termsText}>
              Al crear una cuenta, aceptas nuestros{' '}
              <Text style={styles.termsLink}>Términos y Condiciones</Text>
            </Text>

            <View style={styles.loginSection}>
              <Text style={styles.loginText}>¿Ya tienes una cuenta?</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={styles.loginLinkButton}
              >
                <Text style={styles.loginLinkText}>Iniciar Sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// 🔹 Componentes auxiliares
const InputField = ({ label, icon, placeholder, value, onChangeText, keyboardType }: any) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <Ionicons name={icon} size={20} color="#A0A0A0" style={styles.inputIcon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#A0A0A0"
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
      />
    </View>
  </View>
);

const PasswordField = ({
  label,
  placeholder,
  value,
  onChangeText,
  showPassword,
  toggleShowPassword,
  isInvalid,
  errorText,
}: any) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <Ionicons name="lock-closed-outline" size={20} color="#A0A0A0" style={styles.inputIcon} />
      <TextInput
        style={[styles.input, isInvalid && styles.inputError]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!showPassword}
        placeholderTextColor="#A0A0A0"
      />
      <TouchableOpacity style={styles.visibilityButton} onPress={toggleShowPassword}>
        <Ionicons
          name={showPassword ? 'eye-outline' : 'eye-off-outline'}
          size={20}
          color="#A0A0A0"
        />
      </TouchableOpacity>
    </View>
    {isInvalid && <Text style={styles.errorText}>{errorText}</Text>}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    backgroundColor: '#5B0A0A',
    height: height * 0.25,
    justifyContent: 'flex-end',
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  logoContainer: { alignItems: 'center', paddingHorizontal: 30 },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  formContainer: { flex: 1, paddingHorizontal: 30, paddingTop: 30, paddingBottom: 30 },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  progressStep: { alignItems: 'center' },
  stepDot: { width: 12, height: 12, borderRadius: 6, marginBottom: 8 },
  stepActive: { backgroundColor: '#5B0A0A' },
  stepInactive: { backgroundColor: '#E9ECEF' },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E9ECEF',
    marginHorizontal: 10,
    marginBottom: 8,
  },
  stepText: { fontSize: 12, fontWeight: '600', color: '#5B0A0A' },
  stepTextInactive: { color: '#7F8C8D' },
  form: { width: '100%' },
  inputContainer: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E9ECEF',
    borderRadius: 15,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, paddingVertical: 16, fontSize: 16, color: '#2C3E50', fontWeight: '500' },
  visibilityButton: { padding: 8, marginLeft: 8 },
  inputError: { borderColor: '#E74C3C' },
  errorText: { color: '#E74C3C', fontSize: 12, marginTop: 5, marginLeft: 5 },
  registerButton: {
    backgroundColor: '#5B0A0A',
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#5B0A0A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonInactive: { opacity: 0.4 },
  buttonContent: { alignItems: 'center' },
  registerButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
  buttonSubtext: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 12, marginTop: 2 },
  termsText: {
    color: '#7F8C8D',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 30,
  },
  termsLink: { color: '#5B0A0A', fontWeight: '600' },
  loginSection: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  loginText: { color: '#7F8C8D', fontSize: 15 },
  loginLinkButton: { paddingVertical: 4, paddingHorizontal: 8 },
  loginLinkText: { color: '#5B0A0A', fontSize: 15, fontWeight: 'bold' },
});

export default RegisterScreen;
