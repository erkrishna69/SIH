import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Text } from 'react-native';

export type IconName =
  | 'file-text'
  | 'check-circle'
  | 'bell'
  | 'alert-triangle'
  | 'person'
  | 'user'
  | 'map-pin'
  | 'calendar'
  | 'clock'
  | 'logout'
  | 'qrcode-scan'
  | 'grid'
  | 'arrow-right'
  | 'alert-circle'
  | 'lock'
  | 'shield';

interface AppIconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 20,
  color = '#1D4ED8',
  style,
}) => {
  const renderIcon = () => {
    switch (name) {
      case 'file-text': {
        const w = size * 0.75;
        const h = size;
        return (
          <View
            style={{
              width: w,
              height: h,
              borderWidth: 1.8,
              borderColor: color,
              borderRadius: 3,
              padding: 2,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: '70%',
                height: 1.5,
                backgroundColor: color,
                marginBottom: 2.5,
                borderRadius: 1,
              }}
            />
            <View
              style={{
                width: '70%',
                height: 1.5,
                backgroundColor: color,
                marginBottom: 2.5,
                borderRadius: 1,
              }}
            />
            <View
              style={{
                width: '45%',
                height: 1.5,
                backgroundColor: color,
                alignSelf: 'flex-start',
                marginLeft: 2,
                borderRadius: 1,
              }}
            />
          </View>
        );
      }

      case 'check-circle': {
        return (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1.8,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: size * 0.45,
                height: size * 0.25,
                borderBottomWidth: 1.8,
                borderLeftWidth: 1.8,
                borderColor: color,
                transform: [{ rotate: '-45deg' }, { translateY: -size * 0.05 }],
              }}
            />
          </View>
        );
      }

      case 'bell': {
        const w = size * 0.8;
        const h = size * 0.9;
        return (
          <View
            style={{
              width: w,
              height: h,
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            {/* Top loop */}
            <View
              style={{
                width: 3,
                height: 3,
                borderRadius: 1.5,
                backgroundColor: color,
                marginBottom: 1,
              }}
            />
            {/* Bell dome */}
            <View
              style={{
                width: w,
                height: h * 0.65,
                borderTopLeftRadius: w / 2,
                borderTopRightRadius: w / 2,
                borderBottomLeftRadius: 3,
                borderBottomRightRadius: 3,
                borderWidth: 1.8,
                borderColor: color,
                borderBottomWidth: 2,
              }}
            />
            {/* Clapper */}
            <View
              style={{
                width: 4,
                height: 2.5,
                borderBottomLeftRadius: 2,
                borderBottomRightRadius: 2,
                backgroundColor: color,
                marginTop: 1,
              }}
            />
          </View>
        );
      }

      case 'alert-triangle': {
        return (
          <View
            style={{
              width: size,
              height: size,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 0,
                height: 0,
                backgroundColor: 'transparent',
                borderStyle: 'solid',
                borderLeftWidth: size * 0.45,
                borderRightWidth: size * 0.45,
                borderBottomWidth: size * 0.8,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderBottomColor: color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: size * 0.3,
                  width: 2,
                  height: size * 0.25,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 1,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: size * 0.62,
                  width: 2,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: '#FFFFFF',
                }}
              />
            </View>
          </View>
        );
      }

      case 'person':
      case 'user': {
        const headSize = size * 0.4;
        const bodyWidth = size * 0.75;
        const bodyHeight = size * 0.38;
        return (
          <View
            style={{
              width: size,
              height: size,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: headSize,
                height: headSize,
                borderRadius: headSize / 2,
                backgroundColor: color,
                marginBottom: 2,
              }}
            />
            <View
              style={{
                width: bodyWidth,
                height: bodyHeight,
                borderTopLeftRadius: bodyWidth / 2,
                borderTopRightRadius: bodyWidth / 2,
                backgroundColor: color,
              }}
            />
          </View>
        );
      }

      case 'map-pin': {
        const circleSize = size * 0.7;
        return (
          <View
            style={{
              width: size,
              height: size,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: circleSize,
                height: circleSize,
                borderRadius: circleSize / 2,
                borderWidth: 1.8,
                borderColor: color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: circleSize * 0.35,
                  height: circleSize * 0.35,
                  borderRadius: circleSize * 0.2,
                  backgroundColor: color,
                }}
              />
            </View>
            <View
              style={{
                width: 0,
                height: 0,
                borderLeftWidth: 3,
                borderRightWidth: 3,
                borderTopWidth: 4,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderTopColor: color,
                marginTop: -1,
              }}
            />
          </View>
        );
      }

      case 'calendar':
      case 'clock': {
        return (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1.6,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: size * 0.2,
                width: 1.5,
                height: size * 0.3,
                backgroundColor: color,
                borderRadius: 1,
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: size * 0.45,
                left: size * 0.45,
                width: size * 0.25,
                height: 1.5,
                backgroundColor: color,
                borderRadius: 1,
              }}
            />
          </View>
        );
      }

      case 'logout': {
        return (
          <View
            style={{
              width: size,
              height: size,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Door/box bracket */}
            <View
              style={{
                width: size * 0.5,
                height: size * 0.75,
                borderLeftWidth: 1.8,
                borderTopWidth: 1.8,
                borderBottomWidth: 1.8,
                borderColor: color,
                borderTopLeftRadius: 3,
                borderBottomLeftRadius: 3,
                marginRight: 2,
              }}
            />
            {/* Exit arrow */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: size * 0.35,
                  height: 1.8,
                  backgroundColor: color,
                }}
              />
              <View
                style={{
                  width: size * 0.2,
                  height: size * 0.2,
                  borderTopWidth: 1.8,
                  borderRightWidth: 1.8,
                  borderColor: color,
                  transform: [{ rotate: '45deg' }],
                  marginLeft: -size * 0.1,
                }}
              />
            </View>
          </View>
        );
      }

      case 'qrcode-scan': {
        const cornerSize = size * 0.28;
        const thickness = 2;
        return (
          <View
            style={{
              width: size,
              height: size,
              justifyContent: 'space-between',
              padding: 1,
            }}
          >
            {/* Top row */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: cornerSize,
                  height: cornerSize,
                  borderTopWidth: thickness,
                  borderLeftWidth: thickness,
                  borderColor: color,
                  borderTopLeftRadius: 2,
                }}
              />
              <View
                style={{
                  width: cornerSize,
                  height: cornerSize,
                  borderTopWidth: thickness,
                  borderRightWidth: thickness,
                  borderColor: color,
                  borderTopRightRadius: 2,
                }}
              />
            </View>
            {/* Center dots/blocks */}
            <View
              style={{
                alignSelf: 'center',
                flexDirection: 'row',
                gap: 3,
              }}
            >
              <View
                style={{
                  width: 3.5,
                  height: 3.5,
                  backgroundColor: color,
                  borderRadius: 0.5,
                }}
              />
              <View
                style={{
                  width: 3.5,
                  height: 3.5,
                  backgroundColor: color,
                  borderRadius: 0.5,
                }}
              />
            </View>
            {/* Bottom row */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: cornerSize,
                  height: cornerSize,
                  borderBottomWidth: thickness,
                  borderLeftWidth: thickness,
                  borderColor: color,
                  borderBottomLeftRadius: 2,
                }}
              />
              <View
                style={{
                  width: cornerSize,
                  height: cornerSize,
                  borderBottomWidth: thickness,
                  borderRightWidth: thickness,
                  borderColor: color,
                  borderBottomRightRadius: 2,
                }}
              />
            </View>
          </View>
        );
      }

      case 'grid': {
        const sq = size * 0.38;
        return (
          <View
            style={{
              width: size,
              height: size,
              justifyContent: 'space-between',
              padding: 1,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: sq,
                  height: sq,
                  borderRadius: 2,
                  backgroundColor: color,
                }}
              />
              <View
                style={{
                  width: sq,
                  height: sq,
                  borderRadius: 2,
                  backgroundColor: color,
                }}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: sq,
                  height: sq,
                  borderRadius: 2,
                  backgroundColor: color,
                }}
              />
              <View
                style={{
                  width: sq,
                  height: sq,
                  borderRadius: 2,
                  backgroundColor: color,
                }}
              />
            </View>
          </View>
        );
      }

      case 'alert-circle': {
        return (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1.6,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 1.8,
                height: size * 0.35,
                backgroundColor: color,
                borderRadius: 1,
                marginBottom: 1.5,
              }}
            />
            <View
              style={{
                width: 1.8,
                height: 1.8,
                borderRadius: 0.9,
                backgroundColor: color,
              }}
            />
          </View>
        );
      }

      case 'lock': {
        const shackleWidth = size * 0.52;
        const shackleHeight = size * 0.45;
        const bodyWidth = size * 0.76;
        const bodyHeight = size * 0.55;
        return (
          <View
            style={{
              width: size,
              height: size,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: shackleWidth,
                height: shackleHeight,
                borderTopLeftRadius: shackleWidth / 2,
                borderTopRightRadius: shackleWidth / 2,
                borderWidth: 1.8,
                borderColor: color,
                borderBottomWidth: 0,
                marginBottom: -1,
              }}
            />
            <View
              style={{
                width: bodyWidth,
                height: bodyHeight,
                borderRadius: 3,
                borderWidth: 1.8,
                borderColor: color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 2.2,
                  height: 4,
                  backgroundColor: color,
                  borderRadius: 1,
                }}
              />
            </View>
          </View>
        );
      }

      case 'shield': {
        const w = size * 0.8;
        const h = size * 0.95;
        return (
          <View
            style={{
              width: w,
              height: h,
              borderWidth: 1.8,
              borderColor: color,
              borderTopLeftRadius: 5,
              borderTopRightRadius: 5,
              borderBottomLeftRadius: w * 0.5,
              borderBottomRightRadius: w * 0.5,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: w * 0.35,
                height: w * 0.2,
                borderBottomWidth: 1.8,
                borderLeftWidth: 1.8,
                borderColor: color,
                transform: [{ rotate: '-45deg' }, { translateY: -1 }],
              }}
            />
          </View>
        );
      }

      case 'arrow-right':
      default: {
        return (
          <View
            style={{
              width: size,
              height: size,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: size * 0.5,
                height: 2,
                backgroundColor: color,
              }}
            />
            <View
              style={{
                width: size * 0.3,
                height: size * 0.3,
                borderTopWidth: 2,
                borderRightWidth: 2,
                borderColor: color,
                transform: [{ rotate: '45deg' }],
                marginLeft: -size * 0.15,
              }}
            />
          </View>
        );
      }
    }
  };

  return <View style={style}>{renderIcon()}</View>;
};
