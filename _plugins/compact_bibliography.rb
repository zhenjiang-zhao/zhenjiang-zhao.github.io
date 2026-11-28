require 'jekyll/scholar'

module Jekyll
  class CompactBibliographyTag < Scholar::BibliographyTag
    def sort(entries)
      # Keep Scholar's order within each displayed year.
      by_year = super.group_by do |entry|
        year = entry[:year_o].to_s.strip
        year = entry[:year].to_s if year.empty?
        year.to_i
      end
      by_year.keys.sort.reverse.flat_map { |year| by_year[year] }
    end

    def reference_data(entry, index = nil)
      super.merge('compact_section' => prefix)
    end
  end
end

Liquid::Template.register_tag('compact_bibliography', Jekyll::CompactBibliographyTag)
