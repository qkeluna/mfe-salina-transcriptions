/* eslint-disable react/prop-types */
/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import ReorderIcon from '@/assets/icons/ReorderIcon';
import { Reorder } from 'framer-motion';
import { IoMdAdd } from 'react-icons/io';

const ActiveNoteContent = ({
  contentArray,
  setContentArray,
  draggable,
  setDraggable,
  isContentEdit,
  handleCreateNewContent,
  setIsContentEdit,
  handleSaveEdited,
}: any) => {
  return (
    <Reorder.Group
      values={contentArray}
      onReorder={setContentArray}
      axis="y"
      layoutScroll
      className="flex gap-4 flex-col h-[100vh-200px]"
    >
      {contentArray?.map((content: string, idx: number) => (
        <Reorder.Item
          value={content}
          key={content}
          id={content}
          dragListener={draggable}
          // style={{ boxShadow, y }}

          onDragEnd={() => setDraggable(false)}
        >
          <div
            className={`${
              isContentEdit && ''
            } flex gap-4  justify-center w-full  items-start`}
          >
            <div className="flex gap-4 items-center">
              <div
                onClick={() => handleCreateNewContent(idx)}
                className="cursor-pointer"
              >
                <IoMdAdd />
              </div>
              <div
                className="cursor-grab"
                onMouseEnter={() => setDraggable(true)}
                onMouseLeave={() => setDraggable(false)}
                onTouchStart={() => setDraggable(true)}
              >
                <ReorderIcon />
              </div>
            </div>
            <div
              contentEditable={isContentEdit}
              className={`${
                isContentEdit ? 'px-0 ' : 'px-0 '
              } w-full text-justify outline-none min-h-[50px] [&>img]:w-full`}
              onClick={() => setIsContentEdit(true)}
              // placeholder="Write Something here"
              dangerouslySetInnerHTML={{
                __html: content,
              }}
              onBlur={(e) => handleSaveEdited(e.target.innerHTML, idx)}
            >
              {/* {content} */}
            </div>
          </div>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
};

export default ActiveNoteContent;
