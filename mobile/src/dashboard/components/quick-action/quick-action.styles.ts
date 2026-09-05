import { StyleSheet } from 'react-native';

const COLOR_ACTION = '#1D4ED8';
const COLOR_SURFACE = '#FFFFFF';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: 'transparent',
  },
  button: {
    height: 48,
    backgroundColor: COLOR_ACTION,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  icon: {
    marginRight: 8,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLOR_SURFACE,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
