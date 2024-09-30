/* eslint-disable consistent-return */
import { useToast } from "@/components/ui/use-toast";
import { getLinkMetaData } from "@/services/getLinkMetaData";
import { extractServerErrorMessage } from "@/lib/helpers/stringHelpers.ts";
import { chatWithVideo } from "@/lib/lang/chatWithVideoLang.ts";
import { IUrlMetadata } from "@/lib/typings/ISalina";
// import { useUploadStore } from "@/zustand/stores/useUploadStore";
import { useState } from "react";
import { useMutation } from "react-query";

export const useUrlValidator = () => {
  const { toast } = useToast();
  const { linkMetaData } = getLinkMetaData();
  //   const { setIsVerifyingLink } = useUploadStore();
  const {
    mutateAsync: getLinkMetaDataMutation,
    isLoading: isLoadingLinkMetaData,
    isSuccess: isValidationSuccess,
    reset,
  } = useMutation(linkMetaData);
  const [result, setResult] = useState<IUrlMetadata>();
  const [isSuccess, setIsSuccess] = useState(false);

  const getVideoMetadata = async (link: string) => {
    try {
      //   setIsVerifyingLink(true);

      const linkMedaDataResult = await getLinkMetaDataMutation({ link });

      setResult(linkMedaDataResult.data);
      setIsSuccess(linkMedaDataResult.success);
      //   setIsVerifyingLink(false);

      return linkMedaDataResult;
    } catch (error) {
      //   setIsVerifyingLink(false);

      const { message } = extractServerErrorMessage(error);
      toast({
        variant: "destructive",
        title: chatWithVideo.uploading.error.title,
        description: message || "Unable to get link metadata",
      });
    }
  };

  return {
    getVideoMetadata,
    isLoadingLinkMetaData,
    result,
    isSuccess,
    isValidationSuccess,
    reset,
  };
};

