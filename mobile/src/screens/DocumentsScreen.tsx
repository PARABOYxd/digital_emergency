import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, Plus, FileText, Upload, Trash2 } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';
import api from '../services/api';

const DocumentsScreen = ({ navigation }: any) => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleView = (url: string) => {
    if (url && url.startsWith('http')) {
      Linking.openURL(url).catch(err => {
        Alert.alert('Error', 'Cannot open document URL');
        console.error('Failed to open URL', err);
      });
    } else {
      Alert.alert('Info', 'This document has no valid URL or is a local mock.');
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/premium/documents/my-docs');
      setDocuments(response.data.data.documents);
    } catch (error: any) {
      console.error('Failed to fetch documents', error);
      Alert.alert('Error', 'Failed to load documents: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
      });

      if (!result.canceled) {
        uploadDocument(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const uploadDocument = async (file: any) => {
    try {
      setLoading(true);
      // Mocking upload: in production, we would upload to S3/Firebase Storage first
      await api.post('/premium/documents/upload', {
        title: file.name,
        type: file.mimeType?.includes('pdf') ? 'REPORT' : 'PRESCRIPTION',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', // Example real PDF for viewing
      });

      Alert.alert('Success', 'Document uploaded successfully!');
      fetchDocuments();
    } catch (error) {
      Alert.alert('Error', 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Medical Documents</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.uploadCard}>
          <View style={styles.uploadIcon}>
            <Upload size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.uploadTitle}>Upload New Document</Text>
          <Text style={styles.uploadSubtitle}>Upload insurance cards, reports, or prescriptions (PDF/Images)</Text>
          <TouchableOpacity 
            style={[styles.uploadButton, loading && { opacity: 0.7 }]} 
            onPress={pickDocument}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color={COLORS.white} /> : (
              <>
                <Plus size={24} color={COLORS.white} />
                <Text style={styles.uploadBtnText}>Select File</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Your Documents</Text>
        
        {loading && documents.length === 0 ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : documents.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={48} color={COLORS.muted} strokeWidth={1} />
            <Text style={styles.emptyText}>No documents uploaded yet.</Text>
          </View>
        ) : (
          <View style={styles.docList}>
            {documents.map((doc, idx) => (
              <View key={idx} style={styles.docItem}>
                <View style={[styles.docIconBox, { backgroundColor: doc.type === 'REPORT' ? '#EBFBFF' : '#FFF9EB' }]}>
                  <FileText size={20} color={doc.type === 'REPORT' ? '#00B4D8' : '#F4A261'} />
                </View>
                <View style={styles.docInfo}>
                  <Text style={styles.docName} numberOfLines={1}>{doc.title}</Text>
                  <Text style={styles.docDate}>{new Date(doc.createdAt).toLocaleDateString()}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.viewBtn}
                  onPress={() => handleView(doc.fileUrl)}
                >
                  <Text style={styles.viewBtnText}>View</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.m, backgroundColor: COLORS.surface },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  backButton: { padding: SPACING.xs },
  content: { padding: SPACING.l, gap: SPACING.xl },
  uploadCard: { backgroundColor: COLORS.surface, padding: SPACING.xl, borderRadius: BORDER_RADIUS.l, alignItems: 'center', ...SHADOWS.medium, borderStyle: 'dotted', borderWidth: 2, borderColor: COLORS.primary + '40' },
  uploadIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.m },
  uploadTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  uploadSubtitle: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 4, marginBottom: SPACING.xl },
  uploadButton: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.m, borderRadius: BORDER_RADIUS.m, flexDirection: 'row', alignItems: 'center', gap: SPACING.s },
  uploadBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyState: { padding: SPACING.xxl, alignItems: 'center', gap: SPACING.m },
  emptyText: { color: COLORS.muted, fontSize: 16 },
  docList: { gap: SPACING.m },
  docItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: SPACING.m, borderRadius: BORDER_RADIUS.m, ...SHADOWS.light },
  docIconBox: { width: 45, height: 45, borderRadius: BORDER_RADIUS.s, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.m },
  docInfo: { flex: 1 },
  docName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  docDate: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  viewBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: BORDER_RADIUS.s, backgroundColor: '#F1F3F5' },
  viewBtnText: { color: COLORS.secondary, fontSize: 13, fontWeight: '700' }
});

export default DocumentsScreen;
