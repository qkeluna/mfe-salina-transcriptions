/* eslint-disable no-plusplus */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useNotesStore } from '@/zustand/stores/notesStore';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
// import { useState } from 'react';

const NotesPagination = ({ notesMeta }: any) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { setCurrentPage } = useNotesStore();
  const pageQuery = searchParams.get('page');
  const totalPages = Math.ceil(notesMeta?.total / notesMeta?.per_page);
  const pageNumbers = [];

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex w-full gap-1.5 items-center justify-center cursor-pointer ">
      <button
        id="previous-button-notes"
        className="flex gap-1 disabled:text-gray-500"
        type="button"
        // @ts-ignore
        disabled={parseInt(pageQuery, 10) === 1}
        // @ts-ignore
        onClick={() => setCurrentPage((prevPage: number) => prevPage - 1)}
      >
        <ChevronLeft />
        <p>Previous</p>
      </button>

      <div className="flex gap-1.5">
        {/* <ul className="border rounded-md px-4 py-2 hover:bg-slate-100">1</ul>
    <ul className="border rounded-md px-4 py-2 hover:bg-slate-100">1</ul>
    <ul className="border rounded-md px-4 py-2 hover:bg-slate-100">1</ul> */}
        {pageNumbers.map((page: any) => (
          <ul
            key={page}
            className={`border rounded-md px-4 py-2 hover:bg-slate-100 ${
              // @ts-ignore
              parseInt(pageQuery, 10) === page || !pageQuery
                ? 'bg-slate-100'
                : ''
            }`}
            onClick={() => {
              setSearchParams(
                (prevParams) => {
                  prevParams.set('page', page);
                  return prevParams;
                },
                { replace: true },
              );
            }}
          >
            {page}
          </ul>
        ))}
      </div>

      <button
        id="next-button-notes"
        className="flex gap-1 disabled:text-gray-500"
        type="button"
        // @ts-ignore
        disabled={parseInt(pageQuery, 10) === totalPages}
        // @ts-ignore
        onClick={() => setCurrentPage((prevPage: number) => prevPage + 1)}
      >
        <p>Next</p>
        <ChevronRight />
      </button>
    </div>
  );
};

export default NotesPagination;
