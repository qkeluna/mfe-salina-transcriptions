/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
// import { ThreeVerticalDots } from '@/assets/icons';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { useNavigate, useLocation } from 'react-router-dom';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { ThreeVerticalDots } from '@/assets/icons';
import DropdownSort from '../DropdownSort/DropdownSort';
import FolderMenus from '../../MyFiles/FolderMenus';
// import FolderMenus from './FolderMenus';
// import DropdownSort from '../Agents/DropdownSort/DropdownSort';

const SingleFolder = ({ folder_name, _id }: IFolder) => {
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { setFolder } = useFolderStore();

  return (
    <div
      onClick={() => {
        setFolder({ folderName: folder_name });
        navigate(`${pathname}/${_id}`);
      }}
      className="bg-single-folder hover:bg-hover-dropdown cursor-pointer duration-300 pl-4 py-1 rounded-md flex justify-between items-center"
    >
      <p className="truncate" title={folder_name}>
        {folder_name}
      </p>
      <DropdownSort
        icon={<ThreeVerticalDots className="w-[1rem] text-text-paragraph" />}
        sortChildren={
          <FolderMenus
            folderType="agent"
            folderName={folder_name}
            folderId={_id}
          />
        }
        buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 ml-auto bg-transparent hover:bg-transparent"
      />
    </div>
  );
};

export default SingleFolder;
