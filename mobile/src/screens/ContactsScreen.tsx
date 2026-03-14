import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView,
  Alert,
  ActivityIndicator,
  TextInput
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, Plus, Trash2, User, Phone, Users, Lock } from 'lucide-react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ContactsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await api.get('/contacts');
      setContacts(response.data.data.contacts);
    } catch (error) {
      console.error('Failed to fetch contacts', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async () => {
    setError(null);
    if (!newContact.name || !newContact.phone || !newContact.relation) {
      setError('Please fill all fields');
      return;
    }
    setAdding(true);
    try {
      await api.post('/contacts', newContact);
      setShowAddForm(false);
      setNewContact({ name: '', phone: '', relation: '' });
      fetchContacts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add contact');
    } finally {
      setAdding(false);
    }
  };

  const ErrorDisplay = () => error ? (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  ) : null;

  const handleDelete = (id: string) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/contacts/${id}`);
              fetchContacts();
            } catch (error) {
              Alert.alert('Error', 'Failed to remove contact');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Contacts</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBox}>
          <Users size={24} color={COLORS.secondary} />
          <Text style={styles.infoBoxText}>
            {user?.isPremium 
              ? 'Premium: You can add up to 10 contacts.' 
              : 'Free: You can add up to 2 contacts. Upgrade to add more.'}
          </Text>
        </View>

        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contactCard}>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactRelation}>{contact.relation}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(contact.id)} style={styles.deleteButton}>
              <Trash2 size={22} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        ))}

        {showAddForm ? (
          <View style={styles.addForm}>
            <Text style={styles.formTitle}>Add New Contact</Text>
            
            <ErrorDisplay />
            
            <View style={styles.inputWrapper}>
              <User size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Name"
                value={newContact.name}
                onChangeText={(v) => setNewContact({...newContact, name: v})}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Phone size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Phone Number"
                keyboardType="phone-pad"
                value={newContact.phone}
                onChangeText={(v) => setNewContact({...newContact, phone: v})}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Users size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Relation (e.g. Father)"
                value={newContact.relation}
                onChangeText={(v) => setNewContact({...newContact, relation: v})}
              />
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddForm(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleAddContact} disabled={adding}>
                {adding ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.submitText}>Add Contact</Text>}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          contacts.length < (user?.isPremium ? 10 : 2) ? (
            <TouchableOpacity style={styles.addButton} onPress={() => {
              setError(null);
              setShowAddForm(true);
            }}>
              <Plus size={24} color={COLORS.white} />
              <Text style={styles.addButtonText}>Add Contact</Text>
            </TouchableOpacity>
          ) : (
            !user?.isPremium && (
              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: '#F1F3F5', borderWidth: 1, borderColor: '#DDD' }]} 
                onPress={() => navigation.navigate('Subscription')}
              >
                <Lock size={20} color={COLORS.muted} />
                <Text style={[styles.addButtonText, { color: COLORS.muted }]}>Upgrade for more contacts</Text>
              </TouchableOpacity>
            )
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.m,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  backButton: {
    padding: SPACING.xs,
  },
  content: {
    padding: SPACING.l,
    gap: SPACING.m,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 13,
    color: '#1565C0',
    marginLeft: SPACING.s,
    fontWeight: '500',
  },
  contactCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  contactRelation: {
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: '600',
    marginTop: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 2,
  },
  deleteButton: {
    padding: SPACING.s,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.m,
    ...SHADOWS.medium,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: SPACING.s,
  },
  addForm: {
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderRadius: BORDER_RADIUS.m,
    gap: SPACING.m,
    marginTop: SPACING.m,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.secondary + '30',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: BORDER_RADIUS.m,
    paddingHorizontal: SPACING.m,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  inputIcon: {
    marginRight: SPACING.s,
  },
  input: {
    flex: 1,
    height: 50,
    color: COLORS.text,
    fontSize: 16,
  },
  formActions: {
    flexDirection: 'row',
    gap: SPACING.m,
    marginTop: SPACING.s,
  },
  cancelButton: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.m,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  cancelText: {
    color: COLORS.muted,
    fontWeight: '600',
  },
  submitButton: {
    flex: 2,
    backgroundColor: COLORS.secondary,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.m,
  },
  submitText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: '#FFE5E5',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    marginBottom: SPACING.s,
    borderWidth: 1,
    borderColor: '#FFB2B2',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  }
});

export default ContactsScreen;
