/* "Site Photos" — one document holding every photo on the website.
   Each field name matches a data-cms="..." attribute in the HTML.
   Leave a slot empty to keep the photo that's built into the site.
   Click the crop icon on an image to set its hotspot: that point stays
   in view however the photo gets cropped on desktop or phone. */

const photo = (name, title, description) => ({
  name,
  title,
  description,
  type: 'image',
  options: { hotspot: true },
  fields: [
    {
      name: 'alt',
      title: 'Describe the photo',
      type: 'string',
      description: 'Short description for screen readers and search engines, e.g. "Students building a robot with their teacher".'
    }
  ]
});

const group = (name, title) => ({ name, title });

export default {
  name: 'pageImages',
  title: 'Site Photos',
  type: 'document',
  groups: [
    group('home', 'Homepage'),
    group('banners', 'Page banners'),
    group('why', 'Why ICCRA'),
    group('life', 'Student Life'),
    group('curriculum', 'Curriculum')
  ],
  fields: [
    // Homepage
    { ...photo('homeHero', 'Homepage — banner slide 2 (flag wall)', 'The large photo at the top of the homepage. Pick a photo where faces are in the upper/right part; the headline sits bottom-left.'), group: 'home' },
    { ...photo('heroSlide2', 'Homepage — banner slide 2'), group: 'home' },
    { ...photo('heroSlide3', 'Homepage — banner slide 1 (shown first)'), group: 'home' },
    { ...photo('heroSlide4', 'Homepage — banner slide 4'), group: 'home' },
    { ...photo('heroSlide5', 'Homepage — banner slide 5'), group: 'home' },
    { ...photo('heroSlide6', 'Homepage — banner slide 6'), group: 'home' },
    { ...photo('homeFeature1', 'Homepage — "Academic Excellence" photo'), group: 'home' },
    { ...photo('homeFeature2', 'Homepage — "Islamic Values" photo'), group: 'home' },

    // Banner at the top of every other page
    { ...photo('whyHero', 'Why ICCRA — banner'), group: 'banners' },
    { ...photo('curriculumHero', 'Curriculum — banner'), group: 'banners' },
    { ...photo('facultyHero', 'Faculty — banner slide 1'), group: 'banners' },
    { ...photo('facultySlide2', 'Faculty — banner slide 2'), group: 'banners' },
    { ...photo('facultySlide3', 'Faculty — banner slide 3'), group: 'banners' },
    { ...photo('facultySlide4', 'Faculty — banner slide 4'), group: 'banners' },
    { ...photo('facultySlide5', 'Faculty — banner slide 5'), group: 'banners' },
    { ...photo('facultySlide7', 'Faculty — banner slide 7'), group: 'banners' },
    { ...photo('facultySlide8', 'Faculty — banner slide 8'), group: 'banners' },
    { ...photo('studentLifeHero', 'Student Life — banner'), group: 'banners' },
    { ...photo('admissionsHero', 'Admissions — banner'), group: 'banners' },
    { ...photo('faqHero', 'FAQ — banner'), group: 'banners' },
    { ...photo('parentsCommunityHero', 'Parents & Community — banner'), group: 'banners' },
    { ...photo('parentResourcesHero', 'Parent Resources — banner'), group: 'banners' },
    { ...photo('parentHandbookHero', 'Parent Handbook — banner'), group: 'banners' },
    { ...photo('communityGatheringsHero', 'Community Gatherings — banner'), group: 'banners' },
    { ...photo('volunteeringHero', 'Volunteering — banner'), group: 'banners' },
    { ...photo('calendarHero', 'Calendar — banner'), group: 'banners' },

    // Why ICCRA page
    { ...photo('whyFeature1', 'Why ICCRA — 01 Academic Excellence'), group: 'why' },
    { ...photo('whyFeature2', 'Why ICCRA — 02 Islamic Values'), group: 'why' },
    { ...photo('whyFeature3', 'Why ICCRA — 03 Teachers'), group: 'why' },
    // 04 Whole-Child Development is now a slideshow of 12 photos
    { ...photo('beyond1', 'Why ICCRA — Growing beyond the classroom slideshow 1'), group: 'why' },
    { ...photo('beyond2', 'Why ICCRA — Growing beyond the classroom slideshow 2'), group: 'why' },
    { ...photo('beyond3', 'Why ICCRA — Growing beyond the classroom slideshow 3'), group: 'why' },
    { ...photo('beyond4', 'Why ICCRA — Growing beyond the classroom slideshow 4'), group: 'why' },
    { ...photo('beyond5', 'Why ICCRA — Growing beyond the classroom slideshow 5'), group: 'why' },
    { ...photo('beyond6', 'Why ICCRA — Growing beyond the classroom slideshow 6'), group: 'why' },
    { ...photo('beyond7', 'Why ICCRA — Growing beyond the classroom slideshow 7'), group: 'why' },
    { ...photo('beyond8', 'Why ICCRA — Growing beyond the classroom slideshow 8'), group: 'why' },
    { ...photo('beyond9', 'Why ICCRA — Growing beyond the classroom slideshow 9'), group: 'why' },
    { ...photo('beyond10', 'Why ICCRA — Growing beyond the classroom slideshow 10'), group: 'why' },
    { ...photo('beyond11', 'Why ICCRA — Growing beyond the classroom slideshow 11'), group: 'why' },
    { ...photo('beyond12', 'Why ICCRA — Growing beyond the classroom slideshow 12'), group: 'why' },
    { ...photo('beyond13', 'Why ICCRA — Growing beyond the classroom slideshow (clay sculpture)'), group: 'why' },
    { ...photo('beyond14', 'Why ICCRA — Growing beyond the classroom slideshow 14'), group: 'why' },
    { ...photo('beyond15', 'Why ICCRA — Growing beyond the classroom slideshow 15'), group: 'why' },
    { ...photo('beyond16', 'Why ICCRA — Growing beyond the classroom slideshow 16'), group: 'why' },
    { ...photo('beyond17', 'Why ICCRA — Growing beyond the classroom slideshow 17'), group: 'why' },
    { ...photo('beyond18', 'Why ICCRA — Growing beyond the classroom slideshow 18'), group: 'why' },
    { ...photo('beyond19', 'Why ICCRA — Growing beyond the classroom slideshow 19'), group: 'why' },
    { ...photo('beyond20', 'Why ICCRA — Growing beyond the classroom slideshow 20'), group: 'why' },
    { ...photo('beyond21', 'Why ICCRA — Growing beyond the classroom slideshow 21'), group: 'why' },

    // Student Life gallery
    { ...photo('studentLifeGallery1', 'Student Life — large gallery photo'), group: 'life' },
    { ...photo('studentLifeGallery2', 'Student Life — gallery photo 2'), group: 'life' },
    { ...photo('studentLifeGallery3', 'Student Life — gallery photo 3'), group: 'life' },
    { ...photo('studentLifeGallery4', 'Student Life — gallery photo 4'), group: 'life' },
    { ...photo('studentLifeGallery5', 'Student Life — gallery photo 5'), group: 'life' },
    { ...photo('studentCouncil', 'Student Life — Student Council photo'), group: 'life' },
    { ...photo('studentLifeSpellingBee', 'Student Life — Spelling Bee photo'), group: 'life' },

    // Curriculum page
    { ...photo('islamicPhoto1', 'Curriculum — Islamic Studies photo 1'), group: 'curriculum' },
    { ...photo('islamicPhoto2', 'Curriculum — Islamic Studies photo 2'), group: 'curriculum' }
  ],
  preview: { prepare: () => ({ title: 'Site Photos' }) }
};
