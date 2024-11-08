/* eslint-disable react/no-unstable-nested-components */
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  text: string;
}

const TestPromptBox = ({ text }: Props) => {
  return (
    <ReactMarkdown
      children={text}
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children, ...props }) => (
          <h1
            className="text-4xl font-extrabold tracking-tight lg:text-5xl"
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
        blockquote: ({ children, ...props }) => (
          <blockquote className="mt-6 border-l-2 pl-6 italic" {...props}>
            {children}
          </blockquote>
        ),
        p: ({ children, ...props }) => (
          <p className="my-2.5" {...props}>
            {children}
          </p>
        ),
        table: ({ node, ...props }) => (
          <table className="custom-table overflow-auto" {...props} />
        ),

        td: ({ node, ...props }) => (
          <td className="custom-table td min-w-[100px]" {...props} />
        ),
      }}
    />
  );
};

export default TestPromptBox;
