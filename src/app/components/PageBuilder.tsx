import HeroSection, { type HeroProps} from "./HeroSection";
import ServicesSection, { type ServicesProps } from "./ServicesSection";
import BlogSection, { type BlogBlockProps } from "./BlogSection";

export type PageBlock = (HeroProps | ServicesProps | BlogBlockProps) & {
  _key: string;
  _type: 'heroBlock' | 'servicesBlock' | 'blogBlock';
};

export default function PageBuilder({ blocks }: { blocks?: PageBlock[] }) {
    if(!blocks || blocks.length === 0) {
        return null;
    }
  return (
    <>
    {      blocks.map((block) => {
        switch (block._type) {
          case 'heroBlock':
            return <HeroSection key={block._key} data={block as HeroProps} />;
          case 'servicesBlock':
            return <ServicesSection key={block._key} data={block as ServicesProps} />;
          case 'blogBlock':
            return <BlogSection key={block._key} data={block as BlogBlockProps} />;
          default:
            return null;
        }
    }
    )}
    </>
  );
}