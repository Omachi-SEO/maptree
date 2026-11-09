ALTER TABLE public.saved_posts
ADD COLUMN content_format text
CHECK (
	content_format IS NULL OR
	content_format IN (
		'carousel',
		'long-form-post',
		'short-form-post',
		'thread',
		'caption'
	)
);
