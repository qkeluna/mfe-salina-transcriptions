export const IframeSettingsLang = {
  Theme: {
    label: 'Theme',

    options: [
      {
        id: 'E4E4E7',
        color: '#EBEAE9',
        shadeColor: '#ffffff',
        // shadeColor: '#E4E4E7',
        shadeColor1: '#EBEAE9',
      },
      {
        id: 'red',
        color: '#0E1629',
        shadeColor: '#535353',
        shadeColor1: '#0E1629',
        disable: true,
      },
      {
        id: '27286D',
        color: '#27286D',
        shadeColor: '#E8F1FF',
        shadeColor1: '#AAC0F3',
      },
      {
        id: 'blue',
        color: '#9747FF',
        shadeColor1: '#EAE8FF',
        shadeColor: '#F4F1FF',
      },
      {
        id: 'DD2025',
        color: '#DD2025',
        shadeColor: '#FFE8EB',
        shadeColor1: '#FFA5A8',
      },
      {
        id: '5BC083',
        color: '#5BC083',
        shadeColor: '#E8FFF0',
        shadeColor1: '#B5F1CD',
      },
    ],
  },

  field: {
    border: {
      label: 'Form field border color',
    },
  },

  Avatar: {
    label: 'Avatar Image',

    options: [
      { Id: 'operatorsLogo', value: 'operatorsLogo', label: 'Operators Value' },
      { Id: 'yourLogo', value: 'yourLogo', label: 'Your Logo' },
    ],
  },

  FormFieldStyle: {
    label: 'Form field style',

    options: [
      { Id: 'IframeBoxOutline', value: 'boxOutline', label: 'Box Outline' },
      { Id: 'IframeLine', value: 'line', label: 'Line' },
    ],
  },

  Welcome: {
    label: 'Welcome text',
  },

  ChatSound: {
    label: 'Chat sounds',
  },

  ButtonLabel: {
    label: 'Button Label',
  },

  ButtonStyle: {
    label: 'Button Style',

    options: [
      { Id: 'IframeButtonFilled', value: 'filled', label: 'Filled' },
      { Id: 'IframeButtonOutline', value: 'outline', label: 'Outline' },
    ],
  },

  Frame: {
    style: {
      label: 'Frame Style',

      options: [
        { Id: 'on', value: 'on', label: 'On' },
        { Id: 'off', value: 'off', label: 'Off' },
      ],

      thickness: 'Thickness',
      corner: 'Corner Radius',
    },

    size: {
      label: 'Frame Size',

      width: {
        label: 'Width',

        options: [
          { Id: 'pixel', value: 'px', label: 'px' },
          { Id: 'percentage', value: 'percent', label: '%' },
        ],
      },

      height: {
        label: 'Height',

        options: [
          { Id: 'pixel', value: 'px', label: 'px' },
          { Id: 'percentage', value: 'percent', label: '%' },
          { Id: 'auto', value: 'auto', label: 'Auto' },
        ],
      },
    },
  },
};
