import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export type TextSize = 'small' | 'medium' | 'large';

const ICON_SIZES: { [key in TextSize]: number } = {
	small: 20,
	medium: 28,
	large: 36,
};

export default function TextSizeSelector({
	value,
	onChange,
}: {
	value: TextSize;
	onChange: (size: TextSize) => void;
}) {
	return (
		<View style={styles.row}>
			{(['small', 'medium', 'large'] as TextSize[]).map((size) => (
				<TouchableOpacity
					key={size}
					style={[styles.button, value === size && styles.selected]}
					onPress={() => onChange(size)}
					accessibilityLabel={`Set text size to ${size}`}
				>
					<Ionicons
						name="search"
						size={ICON_SIZES[size]}
						color={value === size ? '#222' : '#888'}
						style={{ margin: 2 }}
					/>
				</TouchableOpacity>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	row: {
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		marginVertical: 8,
		marginBottom: 4,
	},
	button: {
		backgroundColor: '#E6E6FA',
		borderRadius: 8,
		paddingVertical: 6,
		paddingHorizontal: 16,
		marginHorizontal: 4,
		borderWidth: 2,
		borderColor: '#D1D1D1',
		alignItems: 'center',
		justifyContent: 'center',
	},
	selected: {
		backgroundColor: '#B3C7F7', // match userBubble for subtle highlight
		borderColor: '#6C63FF',
	},
});
// Moved from chatbot_UI/components/TextSizeSelector.tsx
// ...existing code from TextSizeSelector.tsx (with updated imports)...
