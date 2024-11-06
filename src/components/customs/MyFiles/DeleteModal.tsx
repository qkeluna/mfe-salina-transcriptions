import { Button } from '@/components/ui';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { useFolderStore } from '@/zustand/stores/folderStore';

import { useFileServices } from '@/dataServices/bebot/getFiles';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

const DeleteModal = () => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { folder, resetFolder } = useFolderStore();
  const { singleFile, resetSingleFile } = useFileStore();
  const { agentId, botName } = useAgentListStore(['agentId', 'botName']);

  const { folderIdPath } = useParams();
  const { pathname } = useLocation();
  const myAgents = pathname.includes('/my-agents');

  const { deleteFolder, updateFolder } = useFolderService();
  const { deleteFile } = useFileServices();

  const { mutateAsync: mutateFolder, isLoading: isUpdatingFolder } =
    useMutation(updateFolder);

  const { mutateAsync: deleteFileMutation, isLoading: isDeletingFile } =
    useMutation(deleteFile);

  const { mutateAsync: deleteFolderMutation, isLoading: isDeletingFolder } =
    useMutation(deleteFolder);

  const handleDeleteFolder = async () => {
    try {
      const response = await deleteFolderMutation({
        folder_id: folder.folderId!,
      });

      if (folder.refetch) {
        folder.refetch();
      }

      if (folder.redirect) {
        queryClient.invalidateQueries({
          queryKey: ['myFiles_infiniteFolders'],
        });
        navigate(folder.redirect, { replace: true });

        // window.location.href = folder.redirect;
      }

      toast({
        variant: 'success',
        title: toastLang.success,
        description: response.message || 'Folder successfully deleted',
      });
    } catch (error) {
      console.error(error);
    } finally {
      resetFolder();
    }
  };

  const handleDeleteFile = async () => {
    try {
      await deleteFileMutation({ file_id: [singleFile.fileId] });

      if (folder.refetch) {
        folder.refetch();
      }

      if (singleFile.refetch) {
        singleFile.refetch();

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'File successfully deleted',
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      resetSingleFile();
    }
  };

  const handleRemoveFileFromFolder = async () => {
    let payload: IUpdateFolderRequestPayload | null = null;

    if (folderIdPath && !agentId) {
      payload = {
        method: 'remove',
        folder_id: folderIdPath!,
        file_ids: [singleFile.fileId],
      };
    }

    if (folderIdPath && agentId) {
      payload = {
        method: 'remove',
        folder_id: folderIdPath!,
        agents_id: [agentId],
      };
    }

    try {
      if (!payload) return;
      await mutateFolder(payload);

      if (singleFile.refetch) {
        singleFile.refetch();
      }

      if (folder.refetch) {
        folder.refetch();
      }

      toast({
        variant: 'success',
        title: toastLang.success,
        description: `${myAgents ? 'Agent' : 'File'} successfuly removed`,
      });
    } catch (error) {
      console.error(error);
    } finally {
      resetFolder();
      resetSingleFile();
    }
  };

  const handleSubmit = () => {
    if (folder.folderId) {
      handleDeleteFolder();
    }

    if (singleFile.fileId && singleFile.method === 'delete') {
      handleDeleteFile();
    }

    if (folder.method === 'remove') {
      handleRemoveFileFromFolder();
    }
  };

  const render = () => {
    if (singleFile.method === 'delete') {
      return {
        action: `Delete File (${singleFile.fileName})`,
        title: `${singleFile.fileName}`,
      };
    }

    if (folder.method === 'delete') {
      return {
        action: `Delete Folder (${folder.folderName})`,
        title: `${folder.folderName}`,
      };
    }

    if (folder.method === 'remove') {
      return {
        action: `Remove from folder (${singleFile.fileName}${botName})`,
        title: `${singleFile.fileName}${botName}`,
      };
    }

    return {
      action: '',
      title: '',
    };
  };

  useEffect(() => {
    setTimeout(() => {
      if (buttonRef.current) {
        buttonRef.current.focus();
      }
    }, 0);
    // console.log(buttonRef.current);
  }, [folder.isOpenModal, singleFile.isOpenModal]);

  return (
    <AlertDialog open={folder.isOpenModal || singleFile.isOpenModal}>
      {/* <AlertDialogTrigger>Open</AlertDialogTrigger> */}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle
            title={render().title}
            className="bg-red-500/0 w-[28rem] truncate text-text-paragraph"
          >
            {render().action}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-placeholder-main">
            {folder.method === 'remove'
              ? 'This action will remove the file from inside the folder'
              : `This action cannot be reversed. It will permanently delete this file.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            // onKeyDown={onKeyDown}
            id="delete-file-modal"
            variant="outline"
            onClick={() => {
              resetFolder();
              resetSingleFile();
            }}
            disabled={isDeletingFolder || isDeletingFile || isUpdatingFolder}
          >
            Cancel
          </Button>
          <Button
            id="confirm-file-modal"
            ref={buttonRef}
            loading={isDeletingFolder || isDeletingFile || isUpdatingFolder}
            disabled={isDeletingFolder || isDeletingFile || isUpdatingFolder}
            onClick={handleSubmit}
          >
            Confirm
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteModal;
