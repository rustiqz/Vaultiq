import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../EmptyState';
import Icon from '../icons';
import ListEnd from '../ListEnd';
import ItemAvatar from '../ItemAvatar';
import { displayName, text } from '../itemContent';
import type { VaultStackScreenProps } from '../navigation';
import * as storage from '../storage';
import { colors, fonts, inkAlpha, spacing } from '../theme';
import { Card, SearchBar } from '../ui';
import useRefreshOnRemoteChange from '../useRefreshOnRemoteChange';
import { loadThenRefresh } from '../lib/syncCache';
import * as vault from '../vault';
import type { DecryptedItem } from '../vault';

const EMPTY_COPY: Record<'card' | 'identity' | 'note', { icon: 'card' | 'identity' | 'note'; title: string; hint: string; action: string }> = {
  card: {
    icon: 'card',
    title: 'No cards yet',
    hint: 'Store a payment card so its number, expiry and security code are one tap from copying.',
    action: 'Add a card',
  },
  identity: {
    icon: 'identity',
    title: 'No identities yet',
    hint: 'Keep your name, address and documents ready for the next form that asks.',
    action: 'Add an identity',
  },
  note: {
    icon: 'note',
    title: 'No secure notes yet',
    hint: 'Keep recovery codes, licence keys and private notes encrypted alongside everything else.',
    action: 'Add a note',
  },
};

const END_TEXT: Record<'card' | 'identity' | 'note', string> = {
  card: 'End of the cards. No more plastic to find.',
  identity: 'End of the identities. Everyone is accounted for.',
  note: 'End of the notes. Nothing left to read.',
};

const SEARCH_PLURAL: Record<'card' | 'identity' | 'note', string> = { card: 'cards', identity: 'identities', note: 'notes' };

/** Cards, Identities and Secure Notes each get this same list screen -- one Browse tile per type, per the redesign's IA (Vault Home stays Logins-only). */
export default function TypeListScreen({ route, navigation }: VaultStackScreenProps<'TypeList'>) {
  const { itemType } = route.params;
  const [items, setItems] = useState<DecryptedItem[] | null>(null);
  const [query, setQuery] = useState('');

  const show = useCallback(
    (pulled: DecryptedItem[], lastUsed: Record<string, number>) => {
      const filtered = pulled.filter(item => !item.deleted && item.itemType === itemType);
      filtered.sort((a, b) => (lastUsed[b.id] ?? 0) - (lastUsed[a.id] ?? 0));
      setItems(filtered);
    },
    [itemType],
  );

  // What is on the device first, then a sync that redraws only if it found news.
  const sync = useCallback(async () => {
    const lastUsed = await storage.readLastUsed();
    await loadThenRefresh(vault, pulled => show(pulled, lastUsed));
  }, [show]);

  const reload = useCallback(async () => {
    show(await vault.loadItems(), await storage.readLastUsed());
  }, [show]);

  useFocusEffect(
    useCallback(() => {
      sync();
    }, [sync]),
  );

  // Another device's changes arriving while this screen is in front.
  useRefreshOnRemoteChange(reload);

  const openItem = async (item: DecryptedItem) => {
    await storage.recordItemUsed(item.id);
    navigation.navigate('ItemDetail', { item });
  };

  const visible = (items ?? []).filter(item => {
    if (query.trim() === '') return true;
    const name = text(item.content, 'name');
    return name.toLowerCase().includes(query.trim().toLowerCase());
  });

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={visible}
      keyExtractor={item => item.id}
      ListFooterComponent={visible.length > 0 ? <ListEnd text={END_TEXT[itemType]} /> : undefined}
      // eslint-disable-next-line react/no-unstable-nested-components -- FlatList's own documented separator shape.
      ItemSeparatorComponent={() => <View style={styles.rowDivider} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {/* Nothing to search while there is nothing here. */}
          {items === null || items.length > 0 ? (
            <SearchBar value={query} onChangeText={setQuery} placeholder={`Search ${SEARCH_PLURAL[itemType]}`} />
          ) : null}
          {items !== null && visible.length === 0 &&
            (items.length === 0 ? (
              <EmptyState
                icon={EMPTY_COPY[itemType].icon}
                title={EMPTY_COPY[itemType].title}
                hint={EMPTY_COPY[itemType].hint}
                actionLabel={EMPTY_COPY[itemType].action}
                onAction={() => navigation.navigate('ItemEdit', { mode: 'create', itemType })}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No matches"
                hint={`Nothing matches “${query.trim()}”.`}
                actionLabel="Clear search"
                onAction={() => setQuery('')}
              />
            ))}
        </View>
      }
      renderItem={({ item }) => {
        const name = displayName(item.itemType, item.content, item.id);
        const sub =
          itemType === 'card'
            ? [text(item.content, 'number').slice(-4) && `•••• ${text(item.content, 'number').slice(-4)}`, [text(item.content, 'expiryMonth'), text(item.content, 'expiryYear')].filter(Boolean).join('/')]
                .filter(Boolean)
                .join(' · ')
            : itemType === 'identity'
              ? text(item.content, 'email') || text(item.content, 'city')
              : 'Secure note';
        return (
          <Card style={styles.listRow} onPress={() => openItem(item)}>
            <View style={styles.row}>
              <ItemAvatar itemType={item.itemType} content={item.content} id={item.id} />
              <View style={styles.rowText}>
                <Text style={styles.rowName}>{name}</Text>
                {sub !== '' && <Text style={styles.rowSub}>{sub}</Text>}
              </View>
              <Icon name="chevronRight" size={16} color={colors.ink} />
            </View>
          </Card>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xs,
    paddingBottom: spacing.screen,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  rowDivider: {
    height: 1,
    backgroundColor: inkAlpha(0.1),
  },
  listRow: {
    backgroundColor: 'transparent',
    borderRadius: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 5,
    paddingVertical: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 3,
  },
  rowName: {
    fontFamily: fonts.semiCondensedSemiBold,
    fontSize: 15.5,
    color: colors.ink,
  },
  rowSub: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.ink,
  },
});
