import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ICategoryRequestPayload,
  ICategoryResponsePayload,
  ICreateCategoryRequestPayload,
  ICreateCategoryResponsePayload,
  IDeleteCategoryRequestPayload,
  IDeleteCategoryResponsePayload,
  IUpdateCategoryRequestPayload,
  IUpdateCategoryResponsePayload,
} from '@/lib/typings/ICreateAgent';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE, PUT } = useAxios();
export const useAgentCategoryService = () => {
  const getAllCategoryDao = async (payload?: ICategoryRequestPayload) => {
    const transformedPayload =
      transformPayload<ICategoryRequestPayload>(payload);

    const response = await GET<ICategoryResponsePayload>({
      url: BUBOY.AGENTS.CATEGORY.GET_ALL_CATEGORY,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAllCategory = ({
    payload,
    enabled,
  }: {
    payload: ICategoryRequestPayload;
    enabled?: boolean;
  }) => {
    return useInfiniteQuery<ICategoryResponsePayload, Error>(
      ['category', payload],
      async ({ pageParam }: any) => {
        const pagePayload: ICategoryRequestPayload = {
          ...(payload as ICategoryRequestPayload),
          page: pageParam,
        };
        const response = await getAllCategoryDao(pagePayload);
        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: ICategoryResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  const createCategory = async (payload: ICreateCategoryRequestPayload) => {
    const transformedPayload =
      transformPayload<ICreateCategoryRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<ICreateCategoryResponsePayload>({
      url: BUBOY.AGENTS.CATEGORY.CREATE_CATEGORY,
      data: formData,
    });
    return response.data;
  };

  const updateCategory = async (payload: IUpdateCategoryRequestPayload) => {
    const transformedPayload =
      transformPayload<IUpdateCategoryRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await PUT<IUpdateCategoryResponsePayload, any>({
      url: BUBOY.AGENTS.CATEGORY.UPDATE_CATEGORY,
      data: formData,
    });
    return response.data;
  };

  const deleteCategory = async (payload: IDeleteCategoryRequestPayload) => {
    const transformedPayload =
      transformPayload<IDeleteCategoryRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await DELETE<IDeleteCategoryResponsePayload, any>({
      url: BUBOY.AGENTS.CATEGORY.DELETE_CATEGORY,
      data: formData,
    });
    return response.data;
  };

  return {
    getAllCategoryDao,
    getAllCategory,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};
