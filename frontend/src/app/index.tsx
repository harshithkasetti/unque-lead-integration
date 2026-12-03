
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { socket } from '@/services/socket';
import { Lead, MetaLead } from '@/types/lead';

function getField(fields: MetaLead['field_data'], names: string[]) {
  const field = fields?.find(item =>
    names.includes(item.name.toLowerCase())
  );
  return field?.values?.[0] || '';
}

function formatLead(data: MetaLead): Lead {
  const fields = data.field_data || [];

  const name =
    getField(fields, ['full_name', 'name']) ||
    [
      getField(fields, ['first_name']),
      getField(fields, ['last_name']),
    ].filter(Boolean).join(' ') ||
    'Unknown lead';

  return {
    id: data.id,
    name,
    email: getField(fields, ['email']),
    phone: getField(fields, ['phone_number', 'phone']),
    createdAt: data.created_time || new Date().toISOString(),
  };
}

export default function HomeScreen() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [connection, setConnection] = useState('Connecting');

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnection('Connected'));
    socket.on('disconnect', () => setConnection('Disconnected'));
    socket.on('connect_error', () => setConnection('Connection error'));

    socket.on('newLead', (data: MetaLead) => {
      const newLead = formatLead(data);

      setLeads(previous => {
        if (previous.some(lead => lead.id === newLead.id)) {
          return previous;
        }
        return [newLead, ...previous];
      });
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('newLead');
      socket.disconnect();
    };
  }, []);

  const renderLead = ({ item }: { item: Lead }) => (
    <View style={styles.leadCard}>
      <View style={styles.leadHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.leadInfo}>
          <Text style={styles.leadName}>{item.name}</Text>
          <Text style={styles.leadDate}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>

        <Text style={styles.newBadge}>NEW</Text>
      </View>

      <Text style={styles.detail}>
        Email: {item.email || 'Not provided'}
      </Text>
      <Text style={styles.detail}>
        Phone: {item.phone || 'Not provided'}
      </Text>
      <Text style={styles.leadId}>Lead ID: {item.id}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
     <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.brand}>UNQUE</Text>
        <Text style={styles.heading}>Leads Dashboard</Text>

        <View style={styles.connectionRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  connection === 'Connected' ? '#22C55E' : '#F59E0B',
              },
            ]}
          />
          <Text style={styles.connectionText}>{connection}</Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>TOTAL LEADS RECEIVED</Text>
        <Text style={styles.total}>{leads.length}</Text>
        <Text style={styles.summaryNote}>Live Meta Lead Ads updates</Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Leads</Text>
        <Text style={styles.sectionCount}>{leads.length} received</Text>
      </View>

      <FlatList
        data={leads}
        keyExtractor={item => item.id}
        renderItem={renderLead}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Waiting for new leads</Text>
            <Text style={styles.emptyText}>
              Submit a test lead using Meta's Lead Testing Tool.
              New leads will appear here automatically.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
  },
  brand: {
    color: '#38D9C5',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 3,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 10,
  },
  connectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 8,
  },
  connectionText: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  summaryCard: {
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 18,
    backgroundColor: '#1D2B40',
  },
  summaryLabel: {
    color: '#A9B8CA',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  total: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    marginTop: 8,
  },
  summaryNote: {
    color: '#38D9C5',
    fontSize: 12,
    marginTop: 3,
  },
  sectionHeader: {
    marginHorizontal: 22,
    marginTop: 27,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  sectionCount: {
    color: '#94A3B8',
    fontSize: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },
  leadCard: {
    backgroundColor: '#1D2B40',
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
  },
  leadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#164E63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#67E8F9',
    fontSize: 17,
    fontWeight: '800',
  },
  leadInfo: {
    flex: 1,
    marginLeft: 11,
  },
  leadName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  leadDate: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },
  newBadge: {
    color: '#38D9C5',
    fontSize: 10,
    fontWeight: '800',
  },
  detail: {
    color: '#CBD5E1',
    fontSize: 13,
    marginTop: 7,
  },
  leadId: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 55,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
});
