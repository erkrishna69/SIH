import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { AppIcon } from '../../../components/ui/AppIcon';
import { styles } from './quick-action.styles';
import { QuickActionProps } from './quick-action.types';

export const QuickAction = ({ onScanOnSite }: QuickActionProps) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onScanOnSite} activeOpacity={0.85}>
        <AppIcon
          name="qrcode-scan"
          size={18}
          color="#FFFFFF"
          style={styles.icon}
        />
        <Text style={styles.buttonText}>SCAN PREMISES QR CODE</Text>
      </TouchableOpacity>
    </View>
  );
};

export default QuickAction;
