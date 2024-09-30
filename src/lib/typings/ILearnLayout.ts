export interface Option {
  open: boolean;
  allowedToOpen: boolean;
}

export interface ILayout {
  mainContainer: string;
  activeLayout: string;
  learn: Option;
  chat: Option;
  transcriptSummary: Option;
}

export interface ILearnLayouts {
  whole: ILayout;
  half: ILayout;
  oneThird?: ILayout;
  threeForth: ILayout;
  default?: ILayout;
}
