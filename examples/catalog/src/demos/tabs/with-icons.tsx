import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ImageIcon, ListIcon, VideoIcon } from "@robomous/ui-core/icons";

/** An icon with `data-icon="inline-start"` leads a label and trims the padding on its side. */
export default function WithIcons() {
  return (
    <Tabs defaultValue="images" className="w-full max-w-md">
      <TabsList aria-label="View">
        <TabsTrigger value="images">
          <ImageIcon data-icon="inline-start" />
          Images
        </TabsTrigger>
        <TabsTrigger value="videos">
          <VideoIcon data-icon="inline-start" />
          Videos
        </TabsTrigger>
        <TabsTrigger value="list">
          <ListIcon data-icon="inline-start" />
          List
        </TabsTrigger>
      </TabsList>
      <TabsContent value="images" className="pt-2 text-muted-foreground">
        Content for the images panel.
      </TabsContent>
      <TabsContent value="videos" className="pt-2 text-muted-foreground">
        Content for the videos panel.
      </TabsContent>
      <TabsContent value="list" className="pt-2 text-muted-foreground">
        Content for the list panel.
      </TabsContent>
    </Tabs>
  );
}
