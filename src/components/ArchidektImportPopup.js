import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import Dialog from '../components/DialogPopUp';
import { Button } from './ui/button';
import { TextInput } from './ui/text-input';
import { useArchidekt } from '../hook/useArchidektApi';
import { useApiClient } from '../hook/useApiClient';
import colors from '../theme/colors';
import { Spacing, Typography, BorderRadius } from '../theme/design-tokens';

/**
 * POPUP SIMPLE D'IMPORT ARCHIDEKT
 * Recherche + Import batch en un seul composant
 */
export default function ArchidektImportPopup({ visible, onClose, onComplete }) {
    const { deck: deckAPI } = useApiClient();
    const archidekt = useArchidekt(deckAPI);

    const [username, setUsername] = useState('');
    const [decks, setDecks] = useState([]);
    const [searched, setSearched] = useState(false);
    const [importing, setImporting] = useState(false);
    const [progress, setProgress] = useState(null);
    const [results, setResults] = useState(null);

    // Recherche des decks
    const handleSearch = async () => {
        setSearched(true);
        setResults(null);

        const { data, error } = await archidekt.getUserDecks(username);

        if (!error && data) {
            // Filtre les déjà importés
            const newDecks = await archidekt.filterImported(data);
            setDecks(newDecks);
        } else {
            setDecks([]);
        }
    };

    // Import de tous les decks
    const handleImportAll = async () => {
        if (decks.length === 0) return;

        setImporting(true);
        setProgress({ current: 0, total: decks.length, deckName: '' });

        const importResults = await archidekt.importAllDecks(decks, (prog) => {
            setProgress(prog);
        });

        setProgress(null);
        setImporting(false);
        setResults(importResults);

        // Callback
        if (onComplete) {
            onComplete(importResults);
        }
    };

    // Fermeture
    const handleClose = () => {
        setUsername('');
        setDecks([]);
        setSearched(false);
        setImporting(false);
        setProgress(null);
        setResults(null);
        onClose();
    };

    return (
        <Dialog
            visible={visible}
            onClose={handleClose}
            title="Importer depuis Archidekt"
            actions={[]}
        >
            <View style={styles.container}>
                {/* Info */}
                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                        💡 Importe tous tes decks avec prix et salt calculés automatiquement !
                    </Text>
                </View>

                {/* Recherche */}
                {!importing && !results && (
                    <View style={styles.searchSection}>
                        <TextInput
                            placeholder="Nom d'utilisateur Archidekt"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!archidekt.loading}
                        />
                        <Button
                            title={archidekt.loading ? "Recherche..." : "Rechercher"}
                            onPress={handleSearch}
                            disabled={archidekt.loading || !username.trim()}
                            variant="primary"
                        />
                    </View>
                )}

                {/* Erreur */}
                {archidekt.error && !importing && (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorText}>❌ {archidekt.error}</Text>
                    </View>
                )}

                {/* Loading */}
                {archidekt.loading && (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color={colors.accent} />
                        <Text style={styles.loadingText}>Recherche...</Text>
                    </View>
                )}

                {/* Aucun deck */}
                {!archidekt.loading && !importing && !results && searched && decks.length === 0 && (
                    <View style={styles.center}>
                        <Text style={styles.emptyText}>
                            Aucun nouveau deck à importer
                        </Text>
                    </View>
                )}

                {/* Liste preview */}
                {!archidekt.loading && !importing && !results && decks.length > 0 && (
                    <View>
                        <View style={styles.summary}>
                            <Text style={styles.summaryText}>
                                📦 {decks.length} deck(s) à importer
                            </Text>
                        </View>

                        <ScrollView style={styles.previewList}>
                            {decks.slice(0, 5).map((d) => (
                                <View key={d.id} style={styles.deckItem}>
                                    <Text style={styles.deckName} numberOfLines={1}>
                                        {d.name}
                                    </Text>
                                    <Text style={styles.deckMeta}>
                                        {d.cards?.length || 0} cartes
                                    </Text>
                                </View>
                            ))}
                            {decks.length > 5 && (
                                <Text style={styles.moreText}>
                                    ... et {decks.length - 5} autre(s)
                                </Text>
                            )}
                        </ScrollView>

                        <Button
                            title={`Importer tous les ${decks.length} decks`}
                            onPress={handleImportAll}
                            variant="primary"
                        />
                    </View>
                )}

                {/* Import en cours */}
                {importing && progress && (
                    <View style={styles.center}>
                        <Text style={styles.importTitle}>Import en cours...</Text>

                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: `${progress.percentage}%` }]} />
                        </View>

                        <Text style={styles.progressText}>
                            {progress.current} / {progress.total}
                        </Text>

                        <Text style={styles.currentDeck} numberOfLines={2}>
                            📦 {progress.deckName}
                        </Text>

                        <ActivityIndicator size="large" color={colors.accent} />
                    </View>
                )}

                {/* Résultats */}
                {results && (
                    <View style={styles.center}>
                        <Text style={styles.successTitle}>✅ Terminé !</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.stat}>
                                <Text style={styles.statValue}>{results.imported}</Text>
                                <Text style={styles.statLabel}>Importés</Text>
                            </View>
                            <View style={styles.stat}>
                                <Text style={[styles.statValue, styles.errorValue]}>
                                    {results.failed}
                                </Text>
                                <Text style={styles.statLabel}>Échecs</Text>
                            </View>
                            <View style={styles.stat}>
                                <Text style={styles.statValue}>{results.total}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                        </View>

                        {results.imported > 0 && (
                            <View style={styles.totalsBox}>
                                <Text style={styles.totalsTitle}>📊 Résumé</Text>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>💰 Valeur:</Text>
                                    <Text style={styles.totalValue}>
                                        ${results.totalPrice?.toFixed(2) || '0.00'}
                                    </Text>
                                </View>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>🧂 Salt:</Text>
                                    <Text style={styles.totalValue}>
                                        {results.totalSalt?.toFixed(2) || '0.00'}
                                    </Text>
                                </View>
                            </View>
                        )}

                        <Button
                            title="Fermer"
                            onPress={handleClose}
                            variant="primary"
                        />
                    </View>
                )}

                {/* Bouton Annuler */}
                {!importing && !results && (
                    <Button
                        title="Annuler"
                        onPress={handleClose}
                        variant="secondary"
                    />
                )}
            </View>
        </Dialog>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: Spacing.lg,
        maxHeight: 600,
    },
    infoBox: {
        backgroundColor: colors.accent + '20',
        padding: Spacing.md,
        borderRadius: BorderRadius.sm,
        borderLeftWidth: 3,
        borderLeftColor: colors.accent,
    },
    infoText: {
        color: colors.text,
        fontSize: Typography.caption.fontSize,
        lineHeight: 18,
    },
    searchSection: {
        gap: Spacing.md,
    },
    errorBox: {
        backgroundColor: '#ff000020',
        padding: Spacing.md,
        borderRadius: BorderRadius.sm,
        borderLeftWidth: 3,
        borderLeftColor: '#ff0000',
    },
    errorText: {
        color: '#ff0000',
        fontSize: Typography.body.fontSize,
        fontWeight: '600',
    },
    center: {
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.lg,
    },
    loadingText: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
    },
    emptyText: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    summary: {
        backgroundColor: colors.accent + '20',
        padding: Spacing.md,
        borderRadius: BorderRadius.sm,
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    summaryText: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
    },
    previewList: {
        maxHeight: 200,
        marginBottom: Spacing.md,
    },
    deckItem: {
        backgroundColor: colors.surfaceHover,
        padding: Spacing.sm,
        borderRadius: BorderRadius.xs,
        marginBottom: Spacing.xs,
        borderLeftWidth: 2,
        borderLeftColor: colors.accent,
    },
    deckName: {
        color: colors.text,
        fontSize: Typography.body.fontSize,
        fontWeight: '600',
    },
    deckMeta: {
        color: colors.secondaryText,
        fontSize: Typography.caption.fontSize,
        marginTop: 2,
    },
    moreText: {
        color: colors.secondaryText,
        fontSize: Typography.caption.fontSize,
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: Spacing.xs,
    },
    importTitle: {
        color: colors.text,
        fontSize: Typography.h3.fontSize,
        fontWeight: '700',
    },
    progressBar: {
        width: '100%',
        height: 8,
        backgroundColor: colors.surfaceHover,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.accent,
    },
    progressText: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
    },
    currentDeck: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
    },
    successTitle: {
        color: colors.text,
        fontSize: Typography.h3.fontSize,
        fontWeight: '700',
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.xl,
        paddingVertical: Spacing.md,
    },
    stat: {
        alignItems: 'center',
        gap: Spacing.xs,
    },
    statValue: {
        color: colors.accent,
        fontSize: 32,
        fontWeight: '700',
    },
    errorValue: {
        color: '#ff0000',
    },
    statLabel: {
        color: colors.secondaryText,
        fontSize: Typography.caption.fontSize,
        textTransform: 'uppercase',
    },
    totalsBox: {
        width: '100%',
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.md,
        padding: Spacing.lg,
        gap: Spacing.sm,
        borderWidth: 1,
        borderColor: colors.accent,
    },
    totalsTitle: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: Spacing.xs,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: Spacing.xs,
    },
    totalLabel: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        fontWeight: '600',
    },
    totalValue: {
        color: colors.accent,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
    },
});