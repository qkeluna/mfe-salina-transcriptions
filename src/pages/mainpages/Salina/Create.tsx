/* eslint-disable react/no-unstable-nested-components */
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

const Create = () => {
  return (
    <div>
      <Markdown
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        children="## hello mess <h1>Hello Style!</h1> <br /> [gsdasdsa](https://letstart.com)"
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...props }) => (
            <h1
              className="text-4xl text-red-500 font-extrabold tracking-tight lg:text-5xl"
              {...props}
            >
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2
              className="pb-2 text-3xl font-semibold tracking-tight first:mt-0"
              {...props}
            >
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-2xl font-semibold tracking-tight" {...props}>
              {children}
            </h3>
          ),
          h4: ({ children, ...props }) => (
            <h4 className="text-xl font-semibold tracking-tight" {...props}>
              {children}
            </h4>
          ),
          ul: ({ children, ...props }) => (
            <ul className="list-disc ml-5 mt-1 mb-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ul className="list-decimal ml-5 mt-1 mb-2" {...props}>
              {children}
            </ul>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote className="mt-6 border-l-2 pl-6 italic" {...props}>
              {children}
            </blockquote>
          ),
          p: ({ children, ...props }) => (
            <p className="my-2.5 whitespace-pre-line" {...props}>
              {children}
            </p>
          ),
          a: ({ children, ...props }) => (
            <a
              className="text-primary-500 underline text-xs cursor-pointer"
              target="_blank"
              {...props}
            >
              {children}
            </a>
          ),
          sub: ({ children, ...props }) => (
            <sub
              className="text-primary-500 underline text-xxs cursor-pointer"
              {...props}
            >
              {children}
            </sub>
          ),
          sup: ({ children, ...props }) => (
            <sub
              className="text-primary-500 underline text-xxs cursor-pointer"
              {...props}
            >
              {children}
            </sub>
          ),
          table: ({ node, ...props }) => (
            <table className="custom-table overflow-auto" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className="custom-table min-w-[100px] th" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="custom-table td min-w-[100px]" {...props} />
          ),
        }}
      />
    </div>
  );
};

export default Create;
